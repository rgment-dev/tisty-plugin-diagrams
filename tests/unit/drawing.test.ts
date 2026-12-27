import assert from "node:assert/strict";
import { describe, mock, test } from "node:test";
import "./studio/load.ts";
import samples from "./drawings/tisty.json" with { type: "json" };

Object.assign(globalThis, {
  document: { body: {} },
  getComputedStyle: () => ({ fontFamily: "" }),
});

const { drawer } = await import("../../src/ui/drawing.ts");
const { pictureOf, STARTS, startOf } = await import("../../src/ui/studio/read.ts");

const mermaid = mock.fn(async (_source: string, _named: string, _settings: object) => "");
const drawing = drawer(mermaid);
const unnamed = (svg: string | null) => svg?.replace(/diagram-\d+/g, "diagram-N") ?? null;

describe("the diagrams plugin", () => {
  test("has a sample of Tisty's drawing for each kind it starts and draws", () => {
    const starts = STARTS.filter((kind) => pictureOf(startOf(kind, "en"))).map(
      (kind) => `start ${kind}`,
    );
    assert.deepEqual(
      samples.map((one) => one.name),
      ["flow", "mind", "er", "classes", ...starts],
    );
    for (const one of samples.slice(4)) {
      assert.equal(
        startOf(one.name.slice("start ".length) as (typeof STARTS)[number], "en"),
        one.source,
      );
    }
  });

  for (const sample of samples) {
    test(`is, in light and dark, what Tisty drew for ${sample.name}`, async () => {
      for (const dark of [false, true]) {
        const look = dark ? "dark" : "light";
        const mine = await drawing(sample.source, dark);
        assert.match(mine ?? "", /^<svg style="--diagram-wide:/, look);
        assert.equal(unnamed(mine), sample[look], look);
        assert.equal(mermaid.mock.callCount(), 0);
      }
    });
  }
});

describe("a schema its own drawing would leave something out of", () => {
  const HALF = "erDiagram\n  cliente {\n    int id PK\n  }\n  cliente ||--o{\n";

  test("is Mermaid's", async () => {
    const svg = '<svg viewBox="0 0 160 50"><text>lent</text></svg>';
    const mine = await drawer(async () => svg)(HALF, false);
    assert.match(mine ?? "", /<text>lent<\/text>/);
  });

  test("shows what is understood of it when Mermaid cannot read it either", async () => {
    const refusing = drawer(async () => {
      throw new Error("unreadable");
    });
    assert.match((await refusing(HALF, false)) ?? "", /cliente/);
    assert.equal(await refusing("sequenceDiagram\n  A->>", false), null);
  });
});
