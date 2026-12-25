import assert from "node:assert/strict";
import { before, describe, test } from "node:test";
import type { Classes } from "../../../src/ui/studio/classes.ts";
import type { ClassAltered } from "../../../src/ui/studio/classing.ts";
import { mermaid } from "./load.ts";

const { readClasses, writeClasses } = await import("../../../src/ui/studio/classes.ts");
const {
  classAdded,
  classesPinned,
  classKindChanged,
  classPickedRemoved,
  classRenamed,
  kindKept,
  sameKind,
  visibilityOf,
  withVisibility,
} = await import("../../../src/ui/studio/classing.ts");
const { PALETTES, svgOf } = await import("../../../src/ui/studio/picture.ts");
const { pictureOf } = await import("../../../src/ui/studio/pictures.ts");
const { classJointsOf, classLaid, classScene } = await import("../../../src/ui/studio/scenes.ts");

const unfolded = (said: string) => said.trim().replace(/⏎/g, "\n");
const lines = (table: string) => table.split("\n").filter((line) => line.trim());
const valid = async (source: string) =>
  Boolean(await mermaid.parse(source, { suppressErrors: true }));
const written = (diagram: Classes, made: ClassAltered | null) =>
  writeClasses({
    ...diagram,
    body: made?.body ?? diagram.body,
    places: made?.places ?? diagram.places,
  });

before(() => {
  mermaid.initialize({ startOnLoad: false });
});

const PLACED = unfolded(
  'classDiagram⏎  class Animal {⏎    +String name⏎  }⏎  class Duck⏎  Animal "1" <|-- "many" Duck : hereda⏎  %% tisty: Animal 10 20⏎  %% tisty: Duck -40 300',
);
const placed = () => readClasses(PLACED) as Classes;

describe("classes where they were put", () => {
  test("reads each class's place and gives the diagram back as written", async () => {
    assert.deepEqual(
      placed().places.map((one) => [one.id, one.x, one.y]),
      [
        ["Animal", 10, 20],
        ["Duck", -40, 300],
      ],
    );
    assert.equal(writeClasses(placed()), PLACED);
    assert.partialDeepStrictEqual(classLaid(placed()).get("Duck"), { x: -40, y: 300 });
    assert.equal(await valid(PLACED), true);
  });

  test("writes where every class stands once one is moved, and a new one where it is put", () => {
    const flow = readClasses("classDiagram\n  class A\n  class B\n  A --> B") as Classes;
    const all = classesPinned(flow, classLaid(flow));
    const made = classAdded(all, "Clase", null, { x: 5, y: 6 });

    assert.deepEqual(
      all.places.map((one) => one.id),
      ["A", "B"],
    );
    assert.equal(classesPinned(all, classLaid(all)), all);
    assert.ok(written(all, made).includes("  class Clase1\n  %% tisty: A"));
    assert.equal(written(all, made).endsWith("  %% tisty: Clase1 5 6"), true);
  });

  test("keeps a class's place when it is renamed, and drops it when the class goes", () => {
    const renamed = written(placed(), classRenamed(placed(), "Animal", "Ser"));
    const gone = written(
      placed(),
      classPickedRemoved(placed(), { kind: "classes", names: ["Duck"] }),
    );

    assert.ok(renamed.includes("  %% tisty: Ser 10 20"));
    assert.doesNotMatch(gone, /Duck/);
    assert.equal(classPickedRemoved(placed(), null), null);
  });

  test("draws the picture from the places, with each relation's head and cardinalities", () => {
    const scene = classScene(placed());
    const picture = pictureOf(PLACED);
    const svg = picture ? svgOf(picture, PALETTES.light, null, "sans-serif") : "";

    assert.partialDeepStrictEqual(scene.laid.at.get("Duck"), { x: 40, y: 320 });
    assert.partialDeepStrictEqual(classJointsOf(placed())[0], {
      from: "Duck",
      to: "Animal",
      end: "triangle",
      startLabel: "many",
      endLabel: "1",
    });
    assert.ok(svg.includes('marker-end="url(#triangle)"'));
    assert.ok(svg.includes(">many<"));
  });
});

// One per line: how the class is written → the kind it is made → how it is written then.
const SORTED = `
class A → interface → class A⏎  <<interface>> A
class A {⏎    <<abstract>>⏎  } → enumeration → class A {⏎    <<enumeration>>⏎  }
class A⏎  <<interface>> A → - → class A
class A {⏎    +id⏎  } → abstract → class A {⏎    +id⏎  }⏎  <<abstract>> A
class A⏎  <<interface>> A → interface → class A⏎  <<interface>> A
`;

describe("the kind of a class", () => {
  test("writes `<<…>>` where the class says it, or after it, and takes it off", async () => {
    for (const case_ of lines(SORTED)) {
      const [source, sort, expected] = case_.split(" → ").map((one) => one.trim());
      const diagram = readClasses(unfolded(`classDiagram⏎  ${source}`)) as Classes;
      const text = written(diagram, classKindChanged(diagram, "A", sort === "-" ? null : sort));
      assert.equal(text, unfolded(`classDiagram⏎  ${expected}`), case_);
      assert.equal(await valid(text), true, case_);
    }
  });
});

// One per line: the relation as written → the kind chosen → the arrow written, its head at the same class.
const KINDS = `
<|-- → *-- → *--
--|> → *-- → --*
--|> → --> → -->
<-- → <|-- → <|--
--> → <|-- → --|>
-- → o-- → o--
..|> → -- → --
`;

describe("the kind of a relation", () => {
  test("keeps the head at the class it was at when the kind changes", () => {
    for (const case_ of lines(KINDS)) {
      const [arrow, kind, written] = case_.split(" → ").map((one) => one.trim());
      assert.equal(kindKept(arrow, kind), written, case_);
    }
    assert.equal(sameKind("--|>", "<|--"), true);
    assert.equal(sameKind("-->", "<|--"), false);
  });

  test("reads and sets a member's visibility", () => {
    assert.deepEqual(
      [visibilityOf("+name"), visibilityOf("#id"), visibilityOf("name")],
      ["+", "#", ""],
    );
    assert.equal(withVisibility("+name", "-"), "-name");
    assert.equal(withVisibility("~ name", ""), "name");
  });
});
