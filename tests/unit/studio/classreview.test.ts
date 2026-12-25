import assert from "node:assert/strict";
import { before, describe, test } from "node:test";
import type { Classes } from "../../../src/ui/studio/classes.ts";
import type { ClassAltered } from "../../../src/ui/studio/classing.ts";
import { mermaid } from "./load.ts";

const { readClasses, writeClasses } = await import("../../../src/ui/studio/classes.ts");
const { classRenamed } = await import("../../../src/ui/studio/classing.ts");
const { classesRelaid, classLanesAround, namespaceMoved, namespaceRenamed } = await import(
  "../../../src/ui/studio/classspaces.ts"
);
const { endWordAt } = await import("../../../src/ui/studio/flowroutes.ts");
const { nodeStyled } = await import("../../../src/ui/studio/flowstyles.ts");
const { classLaid } = await import("../../../src/ui/studio/scenes.ts");
const { Position } = await import("../../../src/ui/studio/smoothstep.ts");

const valid = async (source: string) =>
  Boolean(await mermaid.parse(source, { suppressErrors: true }));
const written = (diagram: Classes, made: ClassAltered | null) =>
  writeClasses({
    ...diagram,
    body: made?.body ?? diagram.body,
    places: made?.places ?? diagram.places,
  });
const lines = (table: string) => table.split("\n").filter((line) => line.trim());

before(() => {
  mermaid.initialize({ startOnLoad: false });
});

describe("renaming packages and classes", () => {
  test("renames a package by its name only, never inside the word namespace", async () => {
    const diagram = readClasses("classDiagram\n  namespace name {\n    class A\n  }") as Classes;
    const text = written(diagram, namespaceRenamed(diagram, "name", "Zoo"));

    assert.equal(text, "classDiagram\n  namespace Zoo {\n    class A\n  }");
    assert.equal(await valid(text), true);
  });

  test("renames a class without renaming a package of the same name", () => {
    const diagram = readClasses(
      "classDiagram\n  namespace Animal {\n    class Animal\n  }\n  %% tisty: Animal 0 0 300 200",
    ) as Classes;
    const text = written(diagram, classRenamed(diagram, "Animal", "Ser"));

    assert.ok(text.includes("  namespace Animal {\n    class Ser\n  }"));
  });
});

describe("packages written by hand", () => {
  const diagram = () =>
    readClasses(
      "classDiagram\n  namespace Zoo {\n    class A\n    class B\n  }\n  class C",
    ) as Classes;

  test("draws every package as a lane, around its classes when it has no size of its own", () => {
    const lanes = classLanesAround(diagram(), classLaid(diagram()));

    assert.deepEqual(
      lanes.map((one) => one.id),
      ["Zoo"],
    );
    assert.ok(lanes[0].rect.wide > 150);
  });

  test("moves such a package from where it is drawn, writing its size for the first time", () => {
    const flow = diagram();
    const from = { x: 10, y: 10, wide: 200, tall: 300 };
    const text = written(flow, namespaceMoved(flow, "Zoo", { x: 50, y: 60 }, from));

    assert.ok(text.includes("%% tisty: Zoo 50 60 200 300"));
  });

  test("lays everything out again, writing each package around its classes", () => {
    const text = written(diagram(), classesRelaid(diagram()));
    const again = readClasses(text) as Classes;

    assert.deepEqual(
      again.places.map((one) => one.id),
      ["A", "B", "C", "Zoo"],
    );
    assert.ok(again.places.find((one) => one.id === "Zoo")?.wide! > 150);
  });
});

describe("colours in a class diagram", () => {
  test("writes style lines Mermaid's class diagram reads", async () => {
    const diagram = readClasses("classDiagram\n  class Animal\n  class Duck") as Classes;
    const body = nodeStyled(diagram, "Animal", {
      fill: "#dbeafe",
      color: "#1e3a8a",
      stroke: "#2563eb",
    }).body;
    const text = writeClasses({ ...diagram, body });

    assert.ok(text.includes("  style Animal fill:#dbeafe,color:#1e3a8a,stroke:#2563eb"));
    assert.equal(await valid(text), true);
  });
});

// One per line: the side an end meets its shape by → where its words go and which way they run.
const ENDS = `
right → 106 -10 start
left → 94 -10 end
top → 106 -10 start
bottom → 106 10 start
`;

describe("words at the ends of a line", () => {
  test("sits beside the line and off the shape, whatever side it meets", () => {
    for (const case_ of lines(ENDS)) {
      const [side, where] = case_.split(" → ").map((one) => one.trim());
      const at = endWordAt({ x: 100, y: 0 }, side as (typeof Position)[keyof typeof Position]);
      assert.equal(`${at.x} ${at.y} ${at.anchor}`, where, case_);
    }
    assert.equal(Position.Left, "left");
  });
});
