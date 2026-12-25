import assert from "node:assert/strict";
import { before, describe, test } from "node:test";
import type { Classes } from "../../../src/ui/studio/classes.ts";
import { mermaid } from "./load.ts";

const { readClasses, writeClasses } = await import("../../../src/ui/studio/classes.ts");
const {
  classAdded,
  classesLinked,
  classRemoved,
  classRenamed,
  linkChanged,
  linkRemoved,
  memberAdded,
  memberChanged,
  memberRemoved,
} = await import("../../../src/ui/studio/classing.ts");

// `⏎` is a line break, so a whole diagram fits on its line.
const unfolded = (said: string) => said.trim().replace(/⏎/g, "\n");
const lines = (table: string) => table.split("\n").filter((line) => line.trim());

const valid = async (source: string) =>
  Boolean(await mermaid.parse(source, { suppressErrors: true }));

before(() => {
  mermaid.initialize({ startOnLoad: false });
});

// Class diagrams as people write them, one per line: each is read and given back as written.
const WRITTEN = `
classDiagram⏎  direction LR⏎  class Animal {⏎    <<abstract>>⏎    +String name⏎    +makeSound() void⏎  }⏎  class Duck⏎  Animal <|-- Duck : hereda⏎  Animal "1" *-- "many" Leg : tiene⏎  Animal : +isMammal()⏎  Duck ..|> Swimmer⏎  <<interface>> Swimmer
classDiagram⏎  Animal o-- Zoo⏎  Animal --> Food⏎  Animal ..> Water⏎  Animal -- Owner⏎  Animal .. Ghost⏎  Zoo --* Animal⏎  %% una nota⏎  style Zoo fill:#f9f⏎  note for Zoo "abre a las 9"⏎
---⏎title: Tienda⏎---⏎classDiagram⏎  class Pedido~T~ {⏎    -List~T~ items⏎  }⏎  class Cliente:::vip
`;

// Diagrams the window cannot keep without changing them, one per line.
const REFUSED = `
classDiagram⏎  class A {⏎    +int x
classDiagram⏎  class A⏎  class A
classDiagram⏎  namespace Tienda {⏎    class A⏎    A --> B⏎  }
graph TD⏎  a --> b
`;

describe("reading a class diagram", () => {
  test("reads every diagram people write, Mermaid agrees, and gives it back as written", async () => {
    for (const case_ of lines(WRITTEN)) {
      const source = unfolded(case_);
      const diagram = readClasses(source);
      assert.notEqual(diagram, null, case_);
      assert.equal(writeClasses(diagram as Classes), source, case_);
      assert.equal(await valid(source), true, case_);
    }
  });

  test("refuses what it cannot keep, so the window leaves it as text", () => {
    for (const case_ of lines(REFUSED)) assert.equal(readClasses(unfolded(case_)), null, case_);
  });

  test("reads classes, members in braces or after a colon, notes and relations", () => {
    const diagram = readClasses(unfolded(lines(WRITTEN)[0])) as Classes;

    assert.equal(diagram.direction, "LR");
    assert.deepEqual(
      diagram.classes.map((one) => [one.name, one.note, one.members.map((m) => m.text)]),
      [
        ["Animal", "abstract", ["+String name", "+makeSound() void", "+isMammal()"]],
        ["Duck", null, []],
        ["Leg", null, []],
        ["Swimmer", "interface", []],
      ],
    );
    assert.deepEqual(
      diagram.links.map((one) => [
        one.left,
        one.leftCard,
        one.arrow,
        one.rightCard,
        one.right,
        one.label,
      ]),
      [
        ["Animal", "", "<|--", "", "Duck", "hereda"],
        ["Animal", "1", "*--", "many", "Leg", "tiene"],
        ["Duck", "", "..|>", "", "Swimmer", ""],
      ],
    );
  });
});

const BASE = unfolded(
  "classDiagram⏎  class Animal {⏎    +String name⏎  }⏎  class Duck⏎  Animal <|-- Duck : hereda⏎  Animal : +isMammal()⏎  style Duck fill:#ff0",
);
const of = () => readClasses(BASE) as Classes;
const bodyText = (body: readonly string[]) =>
  writeClasses({ head: of().head, body, places: [], tail: [] });

// One per row: what is done → the text it leaves.
const DONE: [string, () => readonly string[], string][] = [
  ["a new class goes last", () => classAdded(of(), "Clase").body, `${BASE}\n  class Clase1`],
  [
    "a rename reaches every line that names it alone",
    () => classRenamed(of(), "Animal", "Ser").body,
    BASE.replace(/Animal/g, "Ser"),
  ],
  [
    "a member goes inside the braces",
    () => memberAdded(of(), "Animal", "+int age").body,
    BASE.replace("    +String name\n", "    +String name\n    +int age\n"),
  ],
  [
    "a class without braces gets them",
    () => memberAdded(of(), "Duck", "+swim()").body,
    BASE.replace("  class Duck\n", "  class Duck {\n    +swim()\n  }\n"),
  ],
  [
    "a member after a colon stays after a colon",
    () => memberChanged(of(), "Animal", 1, "+isAlive() bool").body,
    BASE.replace("Animal : +isMammal()", "Animal : +isAlive() bool"),
  ],
  [
    "removing a member takes only its line",
    () => memberRemoved(of(), "Animal", 0).body,
    BASE.replace("    +String name\n", ""),
  ],
  ["two classes are related once", () => classesLinked(of(), "Duck", "Animal").body, BASE],
  [
    "a relation's kind, ends and words are written in its line",
    () =>
      linkChanged(of(), 0, { arrow: "*--", leftCard: "1", rightCard: "0..*", label: "tiene" }).body,
    BASE.replace("Animal <|-- Duck : hereda", 'Animal "1" *-- "0..*" Duck : tiene'),
  ],
  [
    "removing a relation takes its line",
    () => linkRemoved(of(), 0).body,
    BASE.replace("  Animal <|-- Duck : hereda\n", ""),
  ],
  [
    "removing a class takes its declaration, members, relations and style",
    () => classRemoved(of(), "Duck").body,
    "classDiagram\n  class Animal {\n    +String name\n  }\n  Animal : +isMammal()",
  ],
];

describe("the arrow between two classes", () => {
  const joined = (line: string) =>
    (readClasses(`classDiagram\n  ${line}`)?.links ?? []).map((one) => [
      one.left,
      one.leftCard,
      one.arrow,
      one.rightCard,
      one.right,
      one.label,
    ]);

  for (const arrow of [
    "<|--",
    "<|..",
    "--|>",
    "..|>",
    "*--",
    "--*",
    "o--",
    "--o",
    "-->",
    "<--",
    "..>",
    "<..",
    "--",
    "..",
  ]) {
    test(`is read whole when it is ${arrow}, and as Mermaid takes it`, async () => {
      assert.deepEqual(joined(`A ${arrow} B`), [["A", "", arrow, "", "B", ""]]);
      assert.deepEqual(joined(`A "1" ${arrow} "0..*" B : tiene`), [
        ["A", "1", arrow, "0..*", "B", "tiene"],
      ]);
      assert.equal(await valid(`classDiagram\n  A ${arrow} B`), true);
    });
  }

  test("is read with no space around it, the longest that fits", () => {
    assert.deepEqual(joined("A-->B"), [["A", "", "-->", "", "B", ""]]);
    assert.deepEqual(joined("A<|--B"), [["A", "", "<|--", "", "B", ""]]);
    assert.deepEqual(joined("A--ooB"), [["A", "", "--o", "", "oB", ""]]);
  });

  test("is not read when it is none of them, so the diagram stays as text", () => {
    for (const arrow of ["--->", "->", "--!>", "=="])
      assert.equal(readClasses(`classDiagram\n  A ${arrow} B`), null, arrow);
  });
});

describe("changing a class diagram", () => {
  test("does each change, keeps the rest as written and leaves valid Mermaid", async () => {
    for (const [said, change, expected] of DONE) {
      const written = bodyText(change());
      assert.equal(written, expected, said);
      assert.equal(await valid(written), true, said);
    }
  });

  test("removes only the class named, whatever letters end its name", async () => {
    const source = unfolded(
      'classDiagram⏎  class Camión⏎  class CamiónGrande⏎  note for Camión "vieja"⏎  note for CamiónGrande "nueva"',
    );
    const classes = readClasses(source) as Classes;
    const written = writeClasses({ ...classes, body: classRemoved(classes, "Camión").body });

    assert.equal(written, 'classDiagram\n  class CamiónGrande\n  note for CamiónGrande "nueva"');
    assert.equal(await valid(written), true);
  });

  test("gives braces to a class written with its style class", async () => {
    const classes = readClasses("classDiagram\n  class Cliente:::vip") as Classes;
    const written = writeClasses({ ...classes, body: memberAdded(classes, "Cliente", "+id").body });

    assert.equal(written, "classDiagram\n  class Cliente:::vip {\n    +id\n  }");
    assert.equal(await valid(written), true);
  });

  test("refuses a name already taken or not one Mermaid reads", () => {
    assert.deepEqual(classRenamed(of(), "Animal", "Duck").body, of().body);
    assert.deepEqual(classRenamed(of(), "Animal", "con-guion").body, of().body);
    assert.deepEqual(classRenamed(of(), "Animal", "dos palabras").picked, {
      kind: "class",
      name: "dos_palabras",
    });
    assert.deepEqual(classesLinked(of(), "Duck", "Animal").picked, { kind: "link", index: 0 });
  });
});

describe("a class diagram written on one line", () => {
  test("is left to Mermaid, and stays read once it has lines of its own", () => {
    assert.equal(readClasses("classDiagram; class A"), null);
    assert.equal(readClasses("classDiagram\n  class A")?.classes.length, 1);
  });
});
