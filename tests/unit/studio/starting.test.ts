import assert from "node:assert/strict";
import { before, describe, test } from "node:test";
import type { Start } from "../../../src/ui/studio/starting.ts";
import { mermaid } from "./load.ts";

const { readClasses } = await import("../../../src/ui/studio/classes.ts");
const { readFlow } = await import("../../../src/ui/studio/flow.ts");
const { kindOf } = await import("../../../src/ui/studio/framing.ts");
const { readMind } = await import("../../../src/ui/studio/mindmap.ts");
const { readSchema } = await import("../../../src/ui/studio/schema.ts");
const { STARTS, startOf } = await import("../../../src/ui/studio/starting.ts");

const valid = async (source: string) =>
  Boolean(await mermaid.parse(source, { suppressErrors: true }));

const READERS: Partial<Record<Start, (source: string) => unknown>> = {
  mindmap: readMind,
  erDiagram: readSchema,
  flowchart: readFlow,
  classDiagram: readClasses,
};

before(() => {
  mermaid.initialize({ startOnLoad: false });
});

describe("the example a new diagram begins with", () => {
  test("is valid Mermaid of its kind in every language, and the window can edit it", async () => {
    for (const language of ["en", "es"]) {
      for (const kind of STARTS) {
        const source = startOf(kind, language);
        const said = `${language} ${kind}`;
        assert.equal(source.endsWith("\n"), true, said);
        assert.equal(await valid(source), true, said);
        const written = ["other", "bars", "pie", "gantt"].includes(kind);
        assert.equal(kindOf(source), written ? "other" : kind, said);
        if (READERS[kind]) assert.notEqual(READERS[kind]?.(source), null, said);
      }
    }
  });
});
