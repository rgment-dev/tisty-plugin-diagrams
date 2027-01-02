import assert from "node:assert/strict";
import { test } from "node:test";
import { refuses } from "../../sdk/simulated.mjs";
import { en } from "../../src/words/en.ts";
import studio from "../../src/words/studio/en.json" with { type: "json" };
import {
  asked,
  diagramWindow,
  drawnBlock,
  eventually,
  type Item,
  quiet,
  SEQUENCE,
} from "../diagrams.ts";
import { whenUnsaved } from "../unsaved.ts";

const SCHEMA = "erDiagram\n  ORDER {\n    int id\n  }\n";
const MAP = "mindmap\n  root((Viaje))\n    Ruta\n";
const IMAGES = [en.pngClear, en.pngLight, en.pngDark, en.jpgLight, en.jpgDark, en.svg];
const LEAVING = [
  { without: ["ui.copy"], rows: IMAGES },
  { without: ["ui.save"], rows: [en.copyImage] },
];

const exportOff = (items: readonly Item[]) => items.find((one) => one.id === "export")?.disabled;

for (const { without, rows } of LEAVING) {
  test(`without ${without}, the menu of the block offers only what is left`, async (t) => {
    const page = await drawnBlock(t, { source: SEQUENCE, without });
    await page.figure.hover();
    await page.exporting.click();
    await page.menu.waitFor();

    assert.deepEqual(await page.rows.allTextContents(), rows);
    assert.equal(await page.menu.locator("hr").count(), 0);
  });

  test(`without ${without}, the menu of the window offers only what is left`, async (t) => {
    const page = await diagramWindow(t, { without });

    assert.equal(exportOff(page.items()), false);
    await page.exporting();

    assert.deepEqual(await page.rows.allTextContents(), rows);
    await page.rows.first().press("Escape");
  });
}

test("with no way out, the block has no Export and still opens its window", async (t) => {
  const page = await drawnBlock(t, { source: SEQUENCE, without: ["ui.copy", "ui.save"] });

  assert.deepEqual(await page.buttons.allTextContents(), [en.open]);
});

test("with no way out, Export is off in the header, and opens no menu if asked", async (t) => {
  const page = await diagramWindow(t, { without: ["ui.copy", "ui.save"] });

  assert.equal(exportOff(page.items()), true);
  await page.mine.ask(page.frame, "command.run", { command: "export", left: 40 });
  assert.equal(await page.menu.count(), 0);
});

test("without ui.copy, a schema offers no text to copy, and is still worked on", async (t) => {
  const all = await diagramWindow(t, { source: SCHEMA });
  await all.button(studio.diagramSchemaCopySql).waitFor();
  const page = await diagramWindow(t, { source: SCHEMA, without: ["ui.copy"] });
  await page.frame.getByRole("toolbar", { name: studio.diagramFlowTools }).waitFor();

  assert.equal(await page.button(studio.diagramSchemaCopySql).count(), 0);
  assert.equal(await page.button(studio.diagramSchemaCopyDbml).count(), 0);
});

for (const [kind, source] of Object.entries({ SEQUENCE, SCHEMA, MAP }))
  test(`without blocks.write, ${kind} is worked on, and each change is asked to the person`, async (t) => {
    const page = await diagramWindow(t, { source, without: ["blocks.write"] });
    const mine = `${source}%% mine\n`;

    await page.text.fill(mine);
    await page.says(mine);
    await page.saveable(true);
    await page.save();
    await eventually(() => page.proposals().length === 1, "nothing was proposed");
    assert.deepEqual(page.proposals(), [{ source: mine }]);
    await page.saveable(true);
    await page.mine.ask(page.frame, "block.decided", { answer: "done", source: mine });

    await page.says(null);
    await page.saveable(false);
    assert.equal(await page.text.inputValue(), mine);
    assert.equal(await page.alert.count(), 0);
    for (const method of ["drafts.save", "block.update"] as const)
      assert.equal(asked(page.mine, method).length, 0, method);
  });

test("without blocks.write, a change the person turns down stays in the window, not saved", async (t) => {
  const page = await diagramWindow(t, { without: ["blocks.write"] });
  const mine = `${SEQUENCE}  B->>A: mine\n`;
  await page.text.fill(mine);
  await page.saveable(true);
  await page.save();
  await eventually(() => page.proposals().length === 1, "nothing was proposed");

  await page.mine.ask(page.frame, "block.decided", { answer: "declined", source: SEQUENCE });
  await quiet();

  assert.equal(await page.text.inputValue(), mine);
  assert.equal(page.holds(), mine);
  await page.saveable(true);
});

test("when blocks.write goes with the window open, saving asks the person", async (t) => {
    let may = true;
    const { "drafts.hold": hold, "drafts.save": save } = whenUnsaved();
    const page = await diagramWindow(t, {
      answers: {
        "drafts.hold": hold,
        "drafts.save": () => (may ? save() : refuses("denied")()),
      },
    });
    const mine = `${SEQUENCE}  B->>A: mine\n`;
    await page.text.fill(mine);
    await page.says(mine);
    may = false;

    for (const [times, answer] of [
      [1, "declined"],
      [2, "done"],
    ] as const) {
      await page.saveable(true);
      await page.save();
      await eventually(() => page.proposals().length === times, "nothing was proposed");
      await page.mine.ask(page.frame, "block.decided", {
        answer,
        source: answer === "done" ? mine : SEQUENCE,
      });
      await quiet();
      assert.equal(await page.text.inputValue(), mine);
    }

    await page.saveable(false);
    assert.deepEqual(page.proposals(), [{ source: mine }, { source: mine }]);
    assert.deepEqual(page.writes(), []);
  });

for (const why of ["denied", "failed"] as const)
  test(`without blocks.write, the person is told to save when Tisty answers ${why} and takes no note`, async (t) => {
    const page = await diagramWindow(t, {
      without: ["blocks.write"],
      answers: { "drafts.hold": refuses(why) },
    });

    await page.text.fill(`${SEQUENCE}  B->>A: mine\n`);

    await page.alert.waitFor();
    assert.equal(await page.alert.textContent(), en.notHeld);
    await page.says(`${SEQUENCE}  B->>A: mine\n`);
  });

test("without blocks.write, what is typed is held and read back as the draft of the block", async (t) => {
  const page = await diagramWindow(t, { without: ["blocks.write"] });
  const mine = `${SEQUENCE}  B->>A: mine\n`;

  await page.text.fill(mine);
  await page.says(mine);

  assert.equal(asked(page.mine, "drafts.get").length, 1);
  const { to, text, whenClosed } = asked(page.mine, "drafts.hold").at(-1)?.args as Record<string, unknown>;
  assert.deepEqual({ to, text, whenClosed }, { to: { block: "open" }, text: mine, whenClosed: "ask" });
  assert.equal(asked(page.mine, "block.hold").length, 0);
});
