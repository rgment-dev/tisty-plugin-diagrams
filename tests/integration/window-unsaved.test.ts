import assert from "node:assert/strict";
import { type TestContext, test } from "node:test";
import { refuses } from "../../sdk/simulated.mjs";
import { en } from "../../src/words/en.ts";
import { diagramWindow, eventually, held, quiet, SEQUENCE } from "../diagrams.ts";
import { stepsOf, unsavedOf } from "../unsaved.ts";

const MINE = `${SEQUENCE}  B->>A: mine\n`;
const LATER = `${SEQUENCE}  B->>A: later\n`;
const THEIRS = `${SEQUENCE}  B->>A: theirs\n`;
const OPENED = { unsaved: null };

async function slow(t: TestContext) {
  const write = held<null>();
  const document = { source: SEQUENCE };
  const page = await diagramWindow(t, {
    answers: {
      "block.update": write.answering,
      "block.get": () => ({
        source: document.source,
        asks: false,
        opens: false,
        language: "mermaid",
      }),
    },
  });
  const written = (times: number) =>
    eventually(() => write.all.length === times, `it was written ${times} times`);
  const saving = async (words: string) => {
    await page.text.fill(words);
    await page.saveable(true);
    await page.save();
    await written(1);
  };
  const moved = async () => {
    document.source = THEIRS;
    await saving(MINE);
    write.all[0].refuse("changed");
    await page.button(en.takeTheirs).waitFor();
  };
  return { ...page, write, written, saving, moved };
}

test("the words are let go only once the document has them", async (t) => {
  const page = await slow(t);
  await page.saving(MINE);
  await quiet();
  assert.deepEqual(stepsOf(page.mine), [OPENED, { unsaved: MINE }, { written: MINE }]);

  page.write.all[0].answer(null);

  await page.says(null);
  assert.deepEqual(stepsOf(page.mine), [
    OPENED,
    { unsaved: MINE },
    { written: MINE },
    { unsaved: null },
  ]);
});

test("words written while saving are never let go with the ones that were saved", async (t) => {
  const page = await slow(t);
  await page.saving(MINE);
  await page.text.fill(LATER);
  await page.says(LATER);

  page.write.all[0].answer(null);
  await quiet();
  assert.deepEqual(unsavedOf(page.mine), [null, MINE, LATER]);

  await page.save();
  await page.written(2);
  page.write.all[1].answer(null);
  await page.says(null);
  assert.deepEqual(stepsOf(page.mine).slice(-2), [{ written: LATER }, { unsaved: null }]);
});

for (const why of ["denied", "failed", "busy", "too-big"] as const)
  test(`words whose write was refused as ${why} are never let go`, async (t) => {
    const page = await diagramWindow(t, { answers: { "block.update": refuses(why) } });
    await page.text.fill(MINE);
    await page.saveable(true);

    await page.save();
    await eventually(() => page.writes().length === 1, "it was written");
    await quiet();

    assert.deepEqual(unsavedOf(page.mine), [null, MINE]);
    assert.equal(await page.text.inputValue(), MINE);
  });

test("words the document moved under are not let go until the person picks theirs", async (t) => {
  const page = await slow(t);
  await page.moved();
  await quiet();
  assert.deepEqual(unsavedOf(page.mine), [null, MINE]);

  await page.button(en.takeTheirs).click();

  await page.says(null);
  await quiet();
  assert.deepEqual(stepsOf(page.mine), [
    OPENED,
    { unsaved: MINE },
    { written: MINE },
    { unsaved: null },
  ]);
  assert.equal(await page.text.inputValue(), THEIRS);
});

test("words kept over the document's are written whole, never joined with them", async (t) => {
  const page = await slow(t);
  await page.moved();

  await page.button(en.keepMine).click();
  await page.written(2);
  await quiet();
  assert.deepEqual(unsavedOf(page.mine), [null, MINE]);
  page.write.all[1].answer(null);

  await page.says(null);
  assert.deepEqual(stepsOf(page.mine), [
    OPENED,
    { unsaved: MINE },
    { written: MINE },
    { written: MINE },
    { unsaved: null },
  ]);
});

test("words proposed are let go only once the person accepts them", async (t) => {
  const page = await diagramWindow(t, { asks: true });
  const decide = (answer: "done" | "declined", source: string) =>
    page.mine.ask(page.frame, "block.decided", { answer, source });
  await page.text.fill(MINE);
  await page.saveable(true);
  await page.save();
  await eventually(() => page.proposals().length === 1, "they were proposed");
  await decide("declined", SEQUENCE);
  await quiet();
  assert.deepEqual(unsavedOf(page.mine), [null, MINE]);

  await page.save();
  await eventually(() => page.proposals().length === 2, "they were proposed again");
  await decide("done", MINE);

  await page.says(null);
  assert.deepEqual(stepsOf(page.mine), [
    OPENED,
    { unsaved: MINE },
    { proposed: MINE },
    { proposed: MINE },
    { unsaved: null },
  ]);
});

test("each word is told as it is written, and the last one told is what the window shows", async (t) => {
  const page = await diagramWindow(t);
  await page.text.evaluate((field: HTMLTextAreaElement) => {
    field.focus();
    field.setSelectionRange(field.value.length, field.value.length);
  });

  await page.text.pressSequentially("  B->>A: sí, ñandú ✓", { delay: 5 });

  const shown = await page.text.inputValue();
  assert.equal(shown, `${SEQUENCE}  B->>A: sí, ñandú ✓`);
  await page.says(shown);
  const [opened, ...told] = unsavedOf(page.mine);
  assert.equal(opened, null);
  assert.ok(told.length > 1);
  for (const words of told) assert.ok(words && shown.startsWith(words), `it was told ${words}`);
});

for (const [what, source] of Object.entries({
  "a tab and spaces at the end of a line": "sequenceDiagram\n\tA->>B: hola  \n",
  "blank lines at the end": "sequenceDiagram\n  A->>B: hola\n\n\n",
  "no last line break": "sequenceDiagram\n  A->>B: hola",
  "a fence of its own": "sequenceDiagram\n  Note over A: ```x```\n  A->>B: hola\n",
  "letters past the basic ones": "sequenceDiagram\n  A->>B: día 👩‍🚀 e\u0301\n",
  "words of its header": "---\ntitle: Viaje\n---\nsequenceDiagram\n  A->>B: hola\n",
  "line breaks of Windows": "sequenceDiagram\r\n  A->>B: hola\r\n",
}))
  test(`a diagram with ${what} is left as it is by opening it, and written as the person leaves it`, async (t) => {
    const page = await diagramWindow(t, { source });
    await page.save();
    await quiet();
    assert.deepEqual(stepsOf(page.mine), [OPENED]);

    const changed = `${source.replaceAll("\r", "")}\n%% \t`;
    await page.text.fill(changed);
    await page.saveable(true);
    await page.save();

    await page.says(null);
    assert.deepEqual(stepsOf(page.mine), [
      OPENED,
      { unsaved: changed },
      { written: changed },
      { unsaved: null },
    ]);
  });
