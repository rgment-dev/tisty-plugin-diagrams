import assert from "node:assert/strict";
import { test } from "node:test";
import { refuses } from "../../sdk/simulated.mjs";
import { en } from "../../src/words/en.ts";
import { asked, diagramWindow, eventually, quiet, SEQUENCE } from "../diagrams.ts";
import { namesOf, notToldLeft, whenUnsaved } from "../unsaved.ts";

const MINE = `${SEQUENCE}  B->>A: mine\n`;
const LATER = `${SEQUENCE}  B->>A: later\n`;

test("what was left without saving is there again, and the person is asked before anything is written", async (t) => {
  const page = await diagramWindow(t, { left: MINE });

  assert.equal(await page.alert.textContent(), en.wasLeft);
  assert.equal(await page.text.inputValue(), MINE);
  await page.saveable(true);
  await page.save();
  await quiet();
  assert.deepEqual(page.writes(), []);

  await page.button(en.keepMine).click();
  await eventually(() => page.writes().length === 1, "it was not written");
  await page.says(null);
  await page.alert.waitFor({ state: "detached" });
  assert.deepEqual(page.writes(), [{ source: MINE }]);
});

test("what the document says takes the place of what was left, which is let go", async (t) => {
  const page = await diagramWindow(t, { left: MINE });

  await page.button(en.takeTheirs).click();

  await page.says(null);
  await page.alert.waitFor({ state: "detached" });
  await page.saveable(false);
  assert.equal(await page.text.inputValue(), SEQUENCE);
  assert.deepEqual(page.writes(), []);
});

test("what was left and the person undid is not held again when they keep theirs", async (t) => {
  const page = await diagramWindow(t, { left: MINE });
  await page.text.fill(SEQUENCE);
  await page.says(null);

  await page.button(en.keepMine).click();

  await page.alert.waitFor({ state: "detached" });
  await quiet();
  assert.equal(page.holds(), null);
  assert.deepEqual(page.writes(), [{ source: SEQUENCE }]);
});

test("what was left goes on under its own name, so nothing of it stays behind", async (t) => {
  const page = await diagramWindow(t, { left: MINE });
  await page.says(MINE);

  await page.text.fill(LATER);
  await page.says(LATER);

  assert.ok(namesOf(page.mine).length > 1);
  assert.ok(namesOf(page.mine).every((name) => name === "d-1"));
});

test("what was left and the document says already is let go with no question", async (t) => {
  const page = await diagramWindow(t, { left: SEQUENCE });

  await eventually(() => asked(page.mine, "drafts.drop").length === 1, "it was not let go");
  await quiet();
  assert.equal(await page.alert.count(), 0);
  await page.saveable(false);
});

test("in a document that asks for each change, what was left is proposed and never written", async (t) => {
  const page = await diagramWindow(t, { left: MINE, asks: true });

  await page.button(en.keepMine).click();

  await eventually(() => page.proposals().length === 1, "it was not proposed");
  assert.deepEqual(page.writes(), []);
  assert.equal(page.holds(), MINE);
});

test("the window opens on the document when Tisty cannot say what was left", async (t) => {
  const page = await diagramWindow(t, { answers: notToldLeft });

  assert.equal(await page.text.inputValue(), SEQUENCE);
  assert.equal(await page.alert.count(), 0);
  await page.text.fill(MINE);
  await page.says(MINE);
});

test("words Tisty does not take are said not to be kept until they are gone", async (t) => {
  const page = await diagramWindow(t, {
    answers: whenUnsaved((words) => (words === null ? null : refuses("full")())),
  });

  await page.text.fill(MINE);
  await page.alert.waitFor();
  assert.equal(await page.alert.textContent(), en.notHeld);
  assert.equal(await page.text.inputValue(), MINE);
  await page.text.fill(SEQUENCE);

  await page.alert.waitFor({ state: "detached" });
});

test("when Tisty lets nothing be held, the window works and the person is told to save", async (t) => {
  const page = await diagramWindow(t, {
    left: MINE,
    answers: { "drafts.get": refuses("denied"), "drafts.hold": refuses("denied") },
  });
  assert.equal(await page.text.inputValue(), SEQUENCE);

  await page.text.fill(LATER);

  await page.alert.waitFor();
  assert.equal(await page.alert.textContent(), en.notHeld);
});
