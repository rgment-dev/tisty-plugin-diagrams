import assert from "node:assert/strict";
import { describe, test } from "node:test";
import type { Drawing } from "tisty-api";
import { tisty } from "../../sdk/simulated.mjs";
import { LENT } from "../diagrams.ts";
import samples from "../unit/drawings/tisty.json" with { type: "json" };

describe("the picture Tisty is answered with", () => {
  for (const sample of samples.slice(0, 4)) {
    test(`is as wide in letters as Tisty's own drawing of ${sample.name} says`, async (t) => {
      const said = Number(/--diagram-wide:([\d.]+)em/.exec(sample.light)?.[1]);
      assert.ok(said > 0);
      const mine = await tisty(t, { uses: LENT });
      const frame = await mine.open("picture.html");
      for (const dark of [false, true]) {
        const asked = { source: sample.source, dark, width: 600, language: "mermaid" };
        const answer = await mine.ask(frame, "block.draw", asked);
        assert.equal(answer.ok, true, `${answer.refused?.message}`);
        assert.equal((answer.value as Drawing).letters, said);
      }
    });
  }
});
