import assert from "node:assert/strict";
import { describe, mock, test } from "node:test";
import { type NodeChange, NodeChangeset } from "@xyflow/react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { Flow } from "../../../src/ui/studio/flow.ts";
import type { FlowAltered, FlowPicked } from "../../../src/ui/studio/flowing.ts";
import type { Flowing } from "../../../src/ui/studio/useFlow.ts";
import "./load.ts";

const { readFlow, writeFlow } = await import("../../../src/ui/studio/flow.ts");
const { flowLaid, lanesOf } = await import("../../../src/ui/studio/scenes.ts");
const { useCanvasMoves } = await import("../../../src/ui/studio/useCanvasMoves.ts");

const SOURCE =
  "flowchart LR\n  subgraph cli [Cliente]\n    A[Pide]\n  end\n  A --> B\n  C\n  %% tisty: cli 100 0 260 480\n  %% tisty: A 140 60\n  %% tisty: B 400 60\n  %% tisty: C 400 200";

const moving = (picked: FlowPicked) => {
  const flow = readFlow(SOURCE) as Flow;
  const change = mock.fn<(made: FlowAltered | null) => void>();
  const pick = mock.fn<(picked: FlowPicked) => void>();
  const editing: Flowing = { flow, picked, change, pick, undo: null, redo: null };
  const lanes = new Map(lanesOf(flow).map((one) => [one.id, one]));
  let moved: ((changes: Iterable<NodeChange>) => void) | undefined;
  const Probe = () => {
    moved = useCanvasMoves(editing, flowLaid(flow), lanes).moved;
    return null;
  };
  renderToStaticMarkup(createElement(Probe));
  const picks = () => pick.mock.calls.map((call) => call.arguments);
  const text = () => {
    const made = change.mock.calls.at(-1)?.arguments[0];
    return made ? writeFlow({ ...flow, body: made.body, places: made.places ?? flow.places }) : "";
  };
  return { moved: (changes: Iterable<NodeChange>) => moved?.(changes), picks, text };
};

describe("moving and sizing on the canvas", () => {
  test("takes a changeset from the canvas as it takes an array", () => {
    const made = (changes: Iterable<NodeChange>) => {
      const one = moving({ kind: "node", id: "B" });
      one.moved(changes);
      return one;
    };
    const changes: NodeChange[] = [
      { type: "select", id: "C", selected: true },
      { type: "position", id: "A", position: { x: 30, y: 25 }, dragging: false },
    ];
    const changeset = new NodeChangeset();
    changeset.add(changes);

    const fromArray = made(changes);
    const fromChangeset = made(changeset);

    assert.deepEqual(fromChangeset.picks().at(-1), [{ kind: "nodes", ids: ["B", "C"] }]);
    assert.deepEqual(fromChangeset.picks(), fromArray.picks());
    assert.ok(fromChangeset.text().includes("%% tisty: A 130 25"));
    assert.equal(fromChangeset.text(), fromArray.text());
  });
});
