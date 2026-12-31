import assert from "node:assert/strict";
import { type TestContext, test } from "node:test";
import { refuses } from "../../sdk/simulated.mjs";
import { en } from "../../src/words/en.ts";
import { diagramWindow, eventually, held, quiet, SEQUENCE } from "../diagrams.ts";
import { savesHeld, savesOf } from "../unsaved.ts";

const MINE = `${SEQUENCE}  B->>A: mine\n`;
const LATER = `${SEQUENCE}  B->>A: later\n`;
const THEIRS = `${SEQUENCE}  B->>A: theirs\n`;

async function saving(t: TestContext, words = MINE) {
  const save = held<null>();
  const page = await diagramWindow(t, { answers: savesHeld(save.answering) });
  await page.text.fill(words);
  await page.saveable(true);
  await page.save();
  await eventually(() => save.all.length === 1, "it was not saved");
  return { ...page, saves: save };
}

test("what is held is saved by Tisty, with nothing left to save", async (t) => {
  const page = await saving(t);
  await page.saveable(true);

  page.saves.all[0].answer(null);

  await page.saveable(false);
  await quiet();
  assert.deepEqual(page.writes(), []);
  assert.equal(savesOf(page.mine), 1);
  assert.equal(await page.text.inputValue(), MINE);
});

test("what is typed while it is saved goes in the next save", async (t) => {
  const page = await saving(t);
  await page.text.fill(LATER);

  page.saves.all[0].answer(null);
  await page.says(LATER);
  await page.saveable(true);
  await page.mine.ask(page.frame, "command.run", { command: "save" });
  await eventually(() => page.saves.all.length === 2, "it was not saved again");
  page.saves.all[1].answer(null);

  await page.saveable(false);
  assert.deepEqual(page.writes(), []);
  assert.equal(await page.text.inputValue(), LATER);
});

for (const why of ["denied", "failed", "missing"] as const)
  test(`words Tisty does not save by itself, as ${why}, are written by the window`, async (t) => {
    const page = await diagramWindow(t, { answers: { "drafts.save": refuses(why) } });
    await page.text.fill(MINE);
    await page.saveable(true);

    await page.save();

    await eventually(() => page.writes().length === 1, "it was not written");
    await page.saveable(false);
    assert.deepEqual(page.writes(), [{ source: MINE }]);
  });

test("where the document changed, nothing is saved over it until the person picks", async (t) => {
  let source = SEQUENCE;
  let isRead = false;
  const page = await diagramWindow(t, {
    answers: {
      "block.get": () => {
        isRead = source === THEIRS;
        return { source, asks: false, opens: false, language: "mermaid" };
      },
      "block.update": () => (isRead ? null : refuses("changed")()),
    },
  });
  source = THEIRS;
  await page.text.fill(MINE);
  await page.saveable(true);
  await page.save();

  await page.alert.waitFor();
  assert.equal(await page.alert.textContent(), en.moved);
  assert.equal(await page.text.inputValue(), MINE);
  assert.equal(page.holds(), MINE);

  await page.button(en.keepMine).click();
  await page.alert.waitFor({ state: "detached" });
  await page.says(null);
  assert.deepEqual(page.writes().at(-1), { source: MINE });
});
