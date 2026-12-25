import assert from "node:assert/strict";
import { before, describe, test } from "node:test";
import type { Classes } from "../../../src/ui/studio/classes.ts";
import type { ClassAltered } from "../../../src/ui/studio/classing.ts";
import { mermaid } from "./load.ts";

const { readClasses, writeClasses } = await import("../../../src/ui/studio/classes.ts");
const { classKindChanged, classPickedRemoved, classRemoved } = await import(
  "../../../src/ui/studio/classing.ts"
);
const {
  classLanesOf,
  classMovedTo,
  namespaceAdded,
  namespaceMoved,
  namespaceRenamed,
  namespaceResized,
  reclassed,
} = await import("../../../src/ui/studio/classspaces.ts");
const { classScene } = await import("../../../src/ui/studio/scenes.ts");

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

const SPACED = unfolded(
  "classDiagram⏎  namespace Zoo {⏎    class Animal {⏎      +name⏎    }⏎    class Pez⏎  }⏎  class Duck⏎  Animal <|-- Duck⏎  %% tisty: Zoo 0 0 300 360⏎  %% tisty: Animal 30 50⏎  %% tisty: Pez 30 200⏎  %% tisty: Duck 500 50",
);
const spaced = () => readClasses(SPACED) as Classes;

describe("packages", () => {
  test("reads each class's package, and the package's lane, and gives it back as written", async () => {
    assert.deepEqual(
      spaced().classes.map((one) => [one.name, one.group]),
      [
        ["Animal", "Zoo"],
        ["Pez", "Zoo"],
        ["Duck", null],
      ],
    );
    assert.deepEqual(
      classLanesOf(spaced()).map((one) => [one.id, one.rect]),
      [["Zoo", { x: 0, y: 0, wide: 300, tall: 360 }]],
    );
    assert.equal(writeClasses(spaced()), SPACED);
    assert.deepEqual(
      classScene(spaced()).groups.map((one) => one.key),
      ["Zoo"],
    );
    assert.equal(await valid(SPACED), true);
  });

  test("adds a package with a class in it, as Mermaid takes no empty one", async () => {
    const made = namespaceAdded(spaced(), "Mi paquete", "Clase", {
      x: 600,
      y: 0,
      wide: 300,
      tall: 360,
    });
    const text = written(spaced(), made);

    assert.ok(text.includes("  namespace Mi_paquete1 {\n    class Clase1\n  }\n"));
    assert.ok(text.includes("  %% tisty: Mi_paquete1 600 0 300 360"));
    assert.ok(text.includes("  %% tisty: Clase1 624 48"));
    assert.deepEqual(made.picked, { kind: "class", name: "Clase1" });
    assert.equal(await valid(text), true);
  });

  test("moves a package with its classes, and sizes it leaving them where they are", () => {
    const moved = written(spaced(), namespaceMoved(spaced(), "Zoo", { x: 10, y: 20 }));
    const sized = written(
      spaced(),
      namespaceResized(spaced(), "Zoo", { x: 0, y: 0, wide: 400, tall: 200 }),
    );

    assert.ok(moved.includes("%% tisty: Zoo 10 20 300 360"));
    assert.ok(moved.includes("%% tisty: Animal 40 70"));
    assert.ok(moved.includes("%% tisty: Duck 500 50"));
    assert.ok(sized.includes("%% tisty: Zoo 0 0 400 200"));
    assert.equal(namespaceMoved(spaced(), "Nada", { x: 1, y: 1 }).places, undefined);
  });

  test("renames a package where it opens and where it is placed", () => {
    const text = written(spaced(), namespaceRenamed(spaced(), "Zoo", "Granja"));

    assert.ok(text.includes("  namespace Granja {"));
    assert.ok(text.includes("%% tisty: Granja 0 0 300 360"));
    assert.deepEqual(namespaceRenamed(spaced(), "Zoo", "a/b").picked, {
      kind: "namespace",
      name: "Zoo",
    });
    assert.deepEqual(namespaceRenamed(spaced(), "Nada", "Otro").body, spaced().body);
  });
});

// One per line: a class → the package it is moved to (`-` for none) → the diagram left.
const MOVED = `
Duck → Zoo → namespace Zoo {⏎    class Animal {⏎      +name⏎    }⏎    class Pez⏎    class Duck⏎  }⏎  Animal <|-- Duck
Animal → - → namespace Zoo {⏎    class Pez⏎  }⏎  class Duck⏎  Animal <|-- Duck⏎  class Animal {⏎    +name⏎  }
Pez → - → namespace Zoo {⏎    class Animal {⏎      +name⏎    }⏎  }⏎  class Duck⏎  Animal <|-- Duck⏎  class Pez
`;

describe("moving a class in and out of a package", () => {
  test("takes the class with its braces, and a package left empty goes", async () => {
    const plain = unfolded(
      "classDiagram⏎  namespace Zoo {⏎    class Animal {⏎      +name⏎    }⏎    class Pez⏎  }⏎  class Duck⏎  Animal <|-- Duck",
    );
    for (const case_ of lines(MOVED)) {
      const [name, into, expected] = case_.split(" → ").map((one) => one.trim());
      const diagram = readClasses(plain) as Classes;
      const text = written(diagram, classMovedTo(diagram, name, into === "-" ? null : into));
      assert.equal(text, unfolded(`classDiagram⏎  ${expected}`), case_);
      assert.equal(await valid(text), true, case_);
    }
    const alone = readClasses(
      "classDiagram\n  namespace Zoo {\n    class A\n  }\n  A --> B",
    ) as Classes;
    const out = written(alone, classMovedTo(alone, "A", null));
    assert.equal(out, "classDiagram\n  A --> B\n  class A");
    assert.equal(classMovedTo(alone, "A", "Nada").body, alone.body);
  });

  test("puts a class let go in a package's lane in it, and one let go outside out", () => {
    const into = reclassed(spaced(), new Map([["Duck", { x: 100, y: 100, wide: 150, tall: 60 }]]));
    const out = reclassed(spaced(), new Map([["Pez", { x: 900, y: 900, wide: 150, tall: 60 }]]));
    const base = spaced();
    const stays = reclassed(base, new Map([["Duck", { x: 900, y: 900, wide: 150, tall: 60 }]]));

    assert.equal(into.classes.find((one) => one.name === "Duck")?.group, "Zoo");
    assert.equal(out.classes.find((one) => one.name === "Pez")?.group, null);
    assert.equal(stays, base);
  });

  test("keeps the package when its last class is deleted, by taking it out, and a kind said outside", async () => {
    const alone = readClasses(
      "classDiagram\n  namespace Zoo {\n    class A\n  }\n  class B",
    ) as Classes;
    const gone = written(alone, classRemoved(alone, "A"));
    const kinded = written(alone, classKindChanged(alone, "A", "interface"));

    assert.equal(gone, "classDiagram\n  class B");
    assert.equal(
      kinded,
      "classDiagram\n  namespace Zoo {\n    class A\n  }\n  <<interface>> A\n  class B",
    );
    assert.equal(
      written(alone, classPickedRemoved(alone, { kind: "namespace", name: "Zoo" })),
      "classDiagram\n  class A\n  class B",
    );
    for (const text of [gone, kinded]) assert.equal(await valid(text), true);
  });
});
