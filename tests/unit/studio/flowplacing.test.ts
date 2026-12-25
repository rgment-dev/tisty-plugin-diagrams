import assert from "node:assert/strict";
import { describe, test } from "node:test";
import "./load.ts";

const { uncovered } = await import("../../../src/ui/studio/flowtools.ts");

const rect = (x: number, y: number) => ({ x, y, wide: 100, tall: 40 });

describe("a shape added from the palette", () => {
  test("goes to the middle of the pane when nothing is there", () => {
    assert.deepEqual(uncovered({ x: 300, y: 200 }, new Map([["a", rect(0, 0)]])), {
      x: 300,
      y: 200,
    });
  });

  test("steps aside from each shape already sitting in the middle", () => {
    const laid = new Map([
      ["a", rect(250, 180)],
      ["b", rect(274, 204)],
    ]);
    assert.deepEqual(uncovered({ x: 300, y: 200 }, laid), { x: 348, y: 248 });
  });
});
