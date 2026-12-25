import assert from "node:assert/strict";
import { before, describe, test } from "node:test";
import type { Flow } from "../../../src/ui/studio/flow.ts";
import type { Bracketed, Shape } from "../../../src/ui/studio/flowshapes.ts";
import { mermaid } from "./load.ts";

const { readFlow, writeFlow } = await import("../../../src/ui/studio/flow.ts");
const { nodeAddedFrom, nodesPlaced, pinned } = await import("../../../src/ui/studio/flowing.ts");
const { linesOf, outlineOf, sizeOf } = await import("../../../src/ui/studio/flowoutlines.ts");
const { routeOf, sidesOf } = await import("../../../src/ui/studio/flowroutes.ts");
const { NAMED, nameOfShape, shapeNamed } = await import("../../../src/ui/studio/flowshapes.ts");
const { PALETTE, SHAPES, shapeName } = await import("../../../src/ui/studio/paletteshapes.ts");
const { PALETTES, svgOf } = await import("../../../src/ui/studio/picture.ts");
const { pictureOf } = await import("../../../src/ui/studio/pictures.ts");
const { flowLaid, flowScene } = await import("../../../src/ui/studio/scenes.ts");
const { dictionaryOf, sayIn } = await import("../../../src/ui/studio/words.ts");

const unfolded = (said: string) => said.trim().replace(/⏎/g, "\n");
const lines = (table: string) => table.split("\n").filter((line) => line.trim());

const valid = async (source: string) =>
  Boolean(await mermaid.parse(source, { suppressErrors: true }));

before(() => {
  mermaid.initialize({ startOnLoad: false });
});

const BRACKETED: readonly Bracketed[] = [
  "process",
  "rounded",
  "stadium",
  "subroutine",
  "database",
  "circle",
  "double",
  "decision",
  "hexagon",
  "lean",
  "leanLeft",
  "trapezoid",
  "trapezoidDown",
  "flag",
];

// One per line, at 120 × 60: a shape → whether it has a body → how many lines go over it → how far its words drop.
const OUTLINES = `
process → body → 0 → 0
subroutine → body → 2 → 0
database → body → 1 → 4.8
double → body → 1 → 0
decision → body → 0 → 0
person → body → 1 → 12.2
cloud → body → 0 → 0
doc → body → 0 → -3
docs → body → 2 → 0
datastore → body → 2 → 0
browser → body → 1 → 6
console → body → 2 → 6
brace → none → 1 → 0
braces → none → 2 → 0
text → none → 0 → 0
bolt → body → 0 → 0
`;

describe("drawing a shape", () => {
  test("draws each shape from its outline: a body, lines over it, and where its words sit", () => {
    for (const case_ of lines(OUTLINES)) {
      const [shape, body, over, drop] = case_.split(" → ").map((one) => one.trim());
      const outline = outlineOf(shape as Shape, 120, 60);
      assert.deepEqual(
        [outline.body ? "body" : "none", outline.lines.length],
        [body, Number(over)],
        case_,
      );
      assert.ok(Math.abs(outline.drop - Number(drop)) < 0.05, case_);
    }
  });

  test("draws every shape Mermaid knows with plain numbers, at any size", () => {
    for (const shape of [...BRACKETED, ...NAMED])
      for (const [wide, tall] of [
        [120, 60],
        [28, 28],
      ]) {
        const said = [outlineOf(shape, wide, tall).body, ...outlineOf(shape, wide, tall).lines];
        assert.doesNotMatch(said.join(" "), /NaN|Infinity|undefined/, shape);
      }
  });

  test("sizes a shape for its words, keeping circles round and small dots small", () => {
    assert.deepEqual(sizeOf("Uno", "process"), { wide: 90, tall: 42 });
    assert.deepEqual(sizeOf("Una palabra larga", "decision"), { wide: 204, tall: 64 });
    assert.deepEqual(sizeOf("Fin", "circle"), { wide: 90, tall: 90 });
    assert.deepEqual(sizeOf("", "sm-circ"), { wide: 28, tall: 28 });
    assert.deepEqual(sizeOf("Cliente", "person"), { wide: 90, tall: 84 });
    assert.deepEqual(sizeOf("Proveedor", "cloud"), { wide: 134, tall: 64 });
  });

  test("breaks long words into lines of at most 24 characters, and grows the shape to hold them", () => {
    const cases: [string, string[]][] = [
      ["", [""]],
      ["Corto", ["Corto"]],
      ["  dos   espacios ", ["dos espacios"]],
      [
        "la nube es mas una tormenta que una nubecita",
        ["la nube es mas una", "tormenta que una", "nubecita"],
      ],
      ["supercalifragilisticoespialidoso", ["supercalifragilisticoesp", "ialidoso"]],
      ["a supercalifragilisticoespialidoso b", ["a", "supercalifragilisticoesp", "ialidoso b"]],
      ["uno<br/>dos", ["uno", "dos"]],
      ["uno<br>dos<BR />tres", ["uno", "dos", "tres"]],
      [
        "la nube es mas una tormenta<br/>y nada mas",
        ["la nube es mas una", "tormenta", "y nada mas"],
      ],
    ];
    for (const [text, lines] of cases) assert.deepEqual(linesOf(text), lines, text);
    assert.deepEqual(sizeOf("la nube es mas una tormenta que una nubecita", "cloud"), {
      wide: 201,
      tall: 98,
    });
    assert.equal(sizeOf("una decisión que no cabe en una línea", "decision").tall, 98);
  });

  test("names every shape of the palette in both languages", () => {
    for (const locale of ["en", "es"])
      for (const shape of SHAPES)
        assert.doesNotMatch(shapeName(shape, sayIn(dictionaryOf(locale))), /^flow/, shape);
    assert.equal(shapeName("bolt", sayIn(dictionaryOf("es"))), "Enlace de comunicación");
    assert.deepEqual(
      PALETTE.map((one) => one.shapes.length),
      [13, 12, 5, 9, 10, 4],
    );
  });

  test("offers every shape Mermaid draws, once each", () => {
    assert.equal(new Set(SHAPES).size, SHAPES.length);
    assert.equal(SHAPES.length, 53);
    for (const shape of SHAPES) assert.equal(shapeNamed(nameOfShape(shape)), shape, shape);
  });
});

// One per line: the shape an arrow leaves (x y wide tall) | the one it enters → the two sides.
const SIDES = `
0 0 100 40 | 200 0 100 40 → right left
200 0 100 40 | 0 0 100 40 → left right
0 0 100 40 | 0 200 100 40 → bottom top
0 200 100 40 | 0 0 100 40 → top bottom
0 0 100 40 | 90 100 100 40 → bottom top
0 0 100 40 | 150 100 100 40 → right left
0 0 100 40 | 0 0 100 40 → right top
`;

const rect = (said: string) => {
  const [x, y, wide, tall] = said.trim().split(" ").map(Number);
  return { x, y, wide, tall };
};

describe("routing an arrow", () => {
  test("leaves and enters by the sides that face each other across the wider gap", () => {
    for (const case_ of lines(SIDES)) {
      const [shapes, sides] = case_.split(" → ");
      const [from, to] = shapes.split("|").map(rect);
      assert.equal(sidesOf(from, to).join(" "), sides.trim(), case_);
    }
  });

  test("runs at right angles from the middle of one side to the middle of the other", () => {
    const route = routeOf(rect("0 0 100 40"), rect("200 0 100 40"));

    assert.equal(route.path.startsWith("M100 20"), true);
    assert.equal(route.path.endsWith("200 20"), true);
    assert.deepEqual([route.labelX, route.labelY], [150, 20]);
  });
});

const PLACED = unfolded(
  "flowchart LR⏎  A[Uno] --> B[Dos]⏎  B --> C[Tres]⏎  subgraph g1 [Caja]⏎    C⏎  end⏎  %% tisty: A -100 -50⏎  %% tisty: C 300 200",
);

describe("laying out a flowchart with places", () => {
  test("keeps what was placed where it was put and lays out the rest", () => {
    const laid = flowLaid(readFlow(PLACED) as Flow);

    assert.partialDeepStrictEqual(laid.get("A"), { x: -100, y: -50 });
    assert.partialDeepStrictEqual(laid.get("C"), { x: 300, y: 200 });
    assert.ok(Math.abs(laid.get("B")?.x! - 208.4) < 0.05);
    assert.equal(laid.get("B")?.y, 40);
  });

  test("starts the picture at its margin wherever the places are", () => {
    const scene = flowScene(readFlow(PLACED) as Flow);

    assert.partialDeepStrictEqual(scene.laid.at.get("A"), { x: 40, y: 40 });
    assert.partialDeepStrictEqual(scene.laid.at.get("C"), { x: 440, y: 290 });
    assert.deepEqual(scene.laid.size, { wide: 570, tall: 372 });
    assert.equal(scene.groups[0].key, "g1");
  });

  test("draws the picture of a flowchart with Mermaid's newer shapes and its places", () => {
    const source = `${PLACED}\n  D@{ shape: cloud, label: "Nube" }`;
    const picture = pictureOf(source);
    const svg = picture ? svgOf(picture, PALETTES.light, null, "sans-serif") : "";

    assert.ok(svg.includes(">Nube<"));
    assert.ok(svg.includes("translate(40,40)"));
    assert.match(svg, /<path d="M[\d.]+ [\d.]+L/);
    assert.equal(pictureOf('flowchart LR\n  I@{ icon: "fa:user", label: "Yo" }'), null);
  });
});

describe("placing from the canvas", () => {
  const flow = () => readFlow(PLACED) as Flow;

  test("writes where every node stands once one is moved, so nothing else jumps", () => {
    const all = pinned(flow(), flowLaid(flow()));

    assert.deepEqual(
      all.places.map((one) => one.line),
      ["  %% tisty: A -100 -50", "  %% tisty: C 300 200", "  %% tisty: B 208 40"],
    );
    assert.equal(pinned(all, flowLaid(all)), all);
  });

  test("moves several nodes at once and keeps what was chosen", () => {
    const made = nodesPlaced(
      flow(),
      [
        { id: "A", x: 1, y: 2 },
        { id: "B", x: 3, y: 4 },
      ],
      { kind: "node", id: "B" },
    );

    assert.deepEqual(
      made.places?.map((one) => one.line),
      ["  %% tisty: A 1 2", "  %% tisty: C 300 200", "  %% tisty: B 3 4"],
    );
    assert.deepEqual(made.picked, { kind: "node", id: "B" });
  });

  test("adds a node joined from another where an arrow was let go", async () => {
    const made = nodeAddedFrom(flow(), "C", "Paso nuevo", { x: 500, y: 210 });
    const written = writeFlow({ ...flow(), body: made.body, places: made.places ?? [] });

    assert.equal(
      written,
      PLACED.replace("  end\n", "  end\n  C --> n1[Paso nuevo]\n").concat(
        "\n  %% tisty: n1 500 210",
      ),
    );
    assert.deepEqual(made.picked, { kind: "node", id: "n1" });
    assert.equal(await valid(written), true);
  });
});
