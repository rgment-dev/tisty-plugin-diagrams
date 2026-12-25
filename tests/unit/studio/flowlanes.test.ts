import assert from "node:assert/strict";
import { before, describe, test } from "node:test";
import type { Flow } from "../../../src/ui/studio/flow.ts";
import type { FlowAltered } from "../../../src/ui/studio/flowing.ts";
import { mermaid } from "./load.ts";

const { readFlow, writeFlow } = await import("../../../src/ui/studio/flow.ts");
const { groupRenamed } = await import("../../../src/ui/studio/flowing.ts");
const { laneAdded, laneMoved, laneResized, regrouped } = await import(
  "../../../src/ui/studio/flowlanes.ts"
);
const { looksOf, nodeStyled } = await import("../../../src/ui/studio/flowstyles.ts");
const { alignedMoves, nodeDuplicated, nodesRemoved, pickedRemoved, relaid } = await import(
  "../../../src/ui/studio/flowtools.ts"
);
const { PALETTES, svgOf } = await import("../../../src/ui/studio/picture.ts");
const { pictureOf } = await import("../../../src/ui/studio/pictures.ts");
const { flowLaid, flowScene, lanesOf } = await import("../../../src/ui/studio/scenes.ts");

const unfolded = (said: string) => said.trim().replace(/⏎/g, "\n");
const lines = (table: string) => table.split("\n").filter((line) => line.trim());
const valid = async (source: string) =>
  Boolean(await mermaid.parse(source, { suppressErrors: true }));
const written = (flow: Flow, made: FlowAltered | null) =>
  writeFlow({ ...flow, body: made?.body ?? flow.body, places: made?.places ?? flow.places });

before(() => {
  mermaid.initialize({ startOnLoad: false });
});

const LANED = unfolded(
  "flowchart LR⏎  subgraph cli [Cliente]⏎    A[Pide]⏎  end⏎  subgraph caja [Caja]⏎    B[Cobra]⏎  end⏎  A --> B⏎  C[Fuera]⏎  %% tisty: cli 0 0 260 480⏎  %% tisty: caja 300 0 260 480⏎  %% tisty: A 40 60⏎  %% tisty: B 340 60⏎  %% tisty: C 700 60",
);
const laned = () => readFlow(LANED) as Flow;

describe("lanes", () => {
  test("reads a lane's size from its place and gives it back as written", async () => {
    const flow = laned();

    assert.deepEqual(
      lanesOf(flow).map((one) => [one.id, one.rect, one.across]),
      [
        ["cli", { x: 0, y: 0, wide: 260, tall: 480 }, false],
        ["caja", { x: 300, y: 0, wide: 260, tall: 480 }, false],
      ],
    );
    assert.equal(writeFlow(flow), LANED);
    assert.equal(await valid(LANED), true);
  });

  test("adds a lane where it is put, empty, as a group with its size", async () => {
    const made = laneAdded(laned(), "Envío", { x: 600, y: 0, wide: 640, tall: 160 });
    const text = written(laned(), made);

    assert.ok(text.includes("  subgraph g1 [Envío]\n  end\n"));
    assert.equal(text.endsWith("  %% tisty: g1 600 0 640 160"), true);
    assert.deepEqual(made.picked, { kind: "group", id: "g1" });
    assert.equal(await valid(text), true);
  });

  test("moves a lane with the shapes in it, and sizes it leaving them where they are", () => {
    const moved = written(laned(), laneMoved(laned(), "cli", { x: 10, y: 20 }));
    const sized = written(
      laned(),
      laneResized(laned(), "caja", { x: 300, y: 0, wide: 400, tall: 200 }),
    );

    assert.ok(moved.includes("%% tisty: cli 10 20 260 480"));
    assert.ok(moved.includes("%% tisty: A 50 80"));
    assert.ok(moved.includes("%% tisty: B 340 60"));
    assert.ok(sized.includes("%% tisty: caja 300 0 400 200"));
    assert.equal(laneMoved(laned(), "nada", { x: 1, y: 1 }).places, undefined);
  });

  test("draws a lane at its size in the picture, wherever the shapes are", () => {
    const scene = flowScene(laned());
    const picture = pictureOf(LANED);

    assert.deepEqual(
      scene.groups.map((one) => [one.key, one.rect]),
      [
        ["cli", { x: 40, y: 40, wide: 260, tall: 480 }],
        ["caja", { x: 340, y: 40, wide: 260, tall: 480 }],
      ],
    );
    assert.ok(picture ? svgOf(picture, PALETTES.dark, null, "sans-serif") : "".includes(">Caja<"));
  });
});

// One per line: a shape → where its middle is let go → the group it ends in (`-` for none).
const REGROUPED = `
A → 400 100 → caja
A → 900 100 → -
A → 100 100 → cli
C → 100 100 → cli
C → 900 300 → -
`;

describe("joining and leaving lanes", () => {
  test("puts a shape let go in a lane in it, and takes one let go outside every lane out", () => {
    for (const case_ of lines(REGROUPED)) {
      const [id, at, group] = case_.split(" → ").map((one) => one.trim());
      const [x, y] = at.split(" ").map(Number);
      const flow = regrouped(
        laned(),
        new Map([[id, { x: x - 45, y: y - 21, wide: 90, tall: 42 }]]),
      );
      assert.equal(flow.nodes.find((one) => one.id === id)?.group ?? "-", group, case_);
    }
  });

  test("puts a shape back where it was when its lane names it in an arrow and it cannot leave", () => {
    const flow = readFlow(
      unfolded(
        "flowchart LR⏎  subgraph cli [Cliente]⏎    A --> B⏎  end⏎  %% tisty: cli 0 0 260 480⏎  %% tisty: A 40 60⏎  %% tisty: B 40 200",
      ),
    ) as Flow;
    const out = new Map([["A", { x: 900, y: 900, wide: 90, tall: 42 }]]);
    const back = regrouped(flow, out, new Map([["A", { x: 40, y: 60, wide: 90, tall: 42 }]]));

    assert.equal(back.nodes.find((one) => one.id === "A")?.group, "cli");
    assert.partialDeepStrictEqual(
      back.places.find((one) => one.id === "A"),
      { x: 40, y: 60 },
    );
    assert.equal(regrouped(flow, out), flow);
  });

  test("leaves a plain group alone, as only a lane is left by dragging", () => {
    const flow = readFlow(unfolded("flowchart LR⏎  subgraph g [Grupo]⏎    A⏎  end")) as Flow;

    assert.equal(regrouped(flow, new Map([["A", { x: 900, y: 900, wide: 90, tall: 42 }]])), flow);
  });
});

// One per line: the style line a node has (`-` for none) → what is set → the line it is left with.
const STYLED = `
- → fill=#dbeafe color=#1e3a8a → style A fill:#dbeafe,color:#1e3a8a
style A fill:#f00,stroke-width:4px → fill=#dcfce7 → style A fill:#dcfce7,stroke-width:4px
style A fill:#f00,stroke:#000 → fill= → style A stroke:#000
style A fill:#f00 → fill= → -
- → stroke= → -
style A fill:rgb(255,0,0) → stroke=#dc2626 → style A fill:rgb(255,0,0),stroke:#dc2626
style A fill:#f00⏎  style A stroke:#000,fill:#0f0 → color=#111 → style A fill:#0f0,stroke:#000,color:#111
`;

describe("colouring a node", () => {
  test("sets or takes off a colour in the node's own style line, keeping the rest of it", async () => {
    for (const case_ of lines(STYLED)) {
      const [line, what, left] = case_.split(" → ").map((one) => one.trim());
      const source = unfolded(`flowchart LR⏎  A[Uno] --> B${line === "-" ? "" : `⏎  ${line}`}`);
      const flow = readFlow(source) as Flow;
      const change = Object.fromEntries(
        what.split(" ").map((one) => {
          const [key, value] = one.split("=");
          return [key, value || null];
        }),
      );
      const text = written(flow, nodeStyled(flow, "A", change));
      assert.equal(
        text
          .split("\n")
          .filter((one) => one.includes("style"))
          .join("|") || "-",
        left === "-" ? "-" : `  ${left}`,
        case_,
      );
      // What Mermaid did not read before, such as unescaped commas, it still does not; the text is kept.
      assert.equal(await valid(text), await valid(source), case_);
    }
  });

  test("reads the colours each node's style line gives it", () => {
    const flow = readFlow(
      "flowchart LR\n  A --> B\n  style A fill:#fff,stroke:#000,color:#111\n  style B stroke-width:2px",
    ) as Flow;

    assert.deepEqual(looksOf(flow).get("A"), { fill: "#fff", stroke: "#000", color: "#111" });
    assert.deepEqual(looksOf(flow).get("B"), {
      fill: undefined,
      stroke: undefined,
      color: undefined,
    });
    const twice = readFlow("flowchart LR\n  A\n  style A fill:#f00\n  style A fill:#0f0") as Flow;
    assert.deepEqual(looksOf(twice).get("A"), {
      fill: "#0f0",
      stroke: undefined,
      color: undefined,
    });
  });
});

const TOOLED = unfolded(
  "flowchart LR⏎  A[Uno] --> B[Dos]⏎  B --> C⏎  C --> D --> E⏎  style A fill:#dbeafe,color:#1e3a8a⏎  %% tisty: A 0 0⏎  %% tisty: B 200 50",
);
const tooled = () => readFlow(TOOLED) as Flow;

describe("the toolbar's changes", () => {
  test("takes out several nodes at once, or none when one of them cannot go", () => {
    const gone = readFlow(written(tooled(), nodesRemoved(tooled(), ["A", "B"]))) as Flow;

    assert.deepEqual(
      gone.nodes.map((one) => one.id),
      ["C", "D", "E"],
    );
    assert.equal(nodesRemoved(tooled(), ["A", "D"]), null);
    assert.equal(pickedRemoved(tooled(), { kind: "nodes", ids: ["A"] })?.picked, null);
    assert.equal(pickedRemoved(tooled(), { kind: "edge", index: 2 }), null);
    assert.equal(pickedRemoved(tooled(), null), null);
  });

  test("copies a node beside it, with its shape, its colours and its place", async () => {
    const made = nodeDuplicated(tooled(), "A", { x: 0, y: 0, wide: 90, tall: 42 });
    const text = written(tooled(), made);

    assert.ok(text.includes("  n1[Uno]\n"));
    assert.ok(text.includes("  style n1 fill:#dbeafe,color:#1e3a8a"));
    assert.ok(text.includes("  %% tisty: n1 24 24"));
    assert.deepEqual(made?.picked, { kind: "node", id: "n1" });
    assert.equal(nodeDuplicated(tooled(), "Z", undefined), null);
    const classed = readFlow("flowchart LR\n  A[Uno]:::rojo\n  classDef rojo fill:#f00") as Flow;
    assert.ok(
      written(classed, nodeDuplicated(classed, "A", undefined)).includes("  n1[Uno]:::rojo"),
    );
    assert.equal(await valid(text), true);
  });

  test("lays everything out again, each lane around its shapes", () => {
    const flow = laned();
    const text = written(flow, relaid(flow));
    const again = readFlow(text) as Flow;
    const lanes = lanesOf(again);
    const inCli = flowLaid(again).get("A");

    assert.equal(again.places.filter((one) => one.wide === undefined).length, 3);
    assert.deepEqual(
      lanes.map((one) => one.id),
      ["cli", "caja"],
    );
    assert.equal(inCli && inCli.x > lanes[0].rect.x && inCli.y > lanes[0].rect.y, true);
  });
});

const RECTS = new Map([
  ["A", { x: 0, y: 0, wide: 100, tall: 40 }],
  ["B", { x: 200, y: 100, wide: 60, tall: 60 }],
]);

// One per line: how they line up → where A and B go.
const ALIGNED = `
left → 0 0 | 0 100
center → 80 0 | 100 100
right → 160 0 | 200 100
top → 0 0 | 200 0
middle → 0 60 | 200 50
bottom → 0 120 | 200 100
`;

describe("lining up shapes", () => {
  test("moves each shape to the others' edge or middle, along one way only", () => {
    for (const case_ of lines(ALIGNED)) {
      const [how, where] = case_.split(" → ").map((one) => one.trim());
      const moves = alignedMoves(RECTS, ["A", "B", "Z"], how as "left");
      assert.equal(moves.map((one) => `${one.x} ${one.y}`).join(" | "), where, case_);
    }
  });
});

describe("a lane named by several words and no id", () => {
  const flowOf = (rest = "") =>
    readFlow(unfolded(`flowchart LR⏎  subgraph one two⏎    A --> B⏎  end${rest}`)) as Flow;

  for (const [rest, id] of [
    ["", "g1"],
    ["⏎  subgraph g1 [Otro]⏎    C⏎  end", "g2"],
    ["⏎  g1[Otro]", "g2"],
    ["⏎  g1[Otro]⏎  subgraph g2 [Más]⏎    C⏎  end", "g3"],
  ] as const) {
    test(`takes an id nothing else has when renamed, beside ${JSON.stringify(rest)}`, async () => {
      const flow = flowOf(rest);

      const made = groupRenamed(flow, "one two", "Three (four)");
      const text = written(flow, made);
      const read = readFlow(text) as Flow;

      assert.ok(text.includes(`subgraph ${id} ["Three (four)"]`));
      assert.deepEqual(made.picked, { kind: "group", id });
      assert.equal(await valid(text), true);
      assert.equal(read.groups.find((one) => one.id === id)?.title, "Three (four)");
      assert.deepEqual(
        read.nodes.filter((one) => one.id === "A" || one.id === "B").map((one) => one.group),
        [id, id],
      );
    });
  }

  test("keeps an id of one word", () => {
    const flow = readFlow(unfolded("flowchart LR⏎  subgraph Solo⏎    A⏎  end")) as Flow;

    assert.ok(
      written(flow, groupRenamed(flow, "Solo", "Two words")).includes("subgraph Solo [Two words]"),
    );
  });
});
