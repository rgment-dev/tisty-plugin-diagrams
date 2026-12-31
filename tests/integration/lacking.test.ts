import assert from "node:assert/strict";
import { type TestContext, test } from "node:test";
import { tisty } from "../../sdk/simulated.mjs";
import { en } from "../../src/words/en.ts";
import studio from "../../src/words/studio/en.json" with { type: "json" };
import {
  argsOf,
  asked,
  diagramWindow,
  drawnBlock,
  eventually,
  type Item,
  LENT,
  quiet,
  resized,
  SEQUENCE,
  TEXT,
} from "../diagrams.ts";

const SCHEMA = "erDiagram\n  ORDER {\n    int id\n  }\n";
const MAP = "mindmap\n  root((Viaje))\n    Ruta\n";
const IMAGES = [en.pngClear, en.pngLight, en.pngDark, en.jpgLight, en.jpgDark, en.svg];
const LEAVING = [
  { without: ["ui.copy"], rows: IMAGES },
  { without: ["ui.save"], rows: [en.copyImage] },
];

const exportOff = (items: readonly Item[]) => items.find((one) => one.id === "export")?.disabled;

async function lookedAt(t: TestContext, source: string) {
  const mine = await tisty(t, {
    uses: LENT,
    without: ["blocks.write"],
    answers: { "block.get": { source, asks: false, opens: false, language: "mermaid" } },
  });
  const frame = await mine.open("window.html");
  await resized(frame, 1000, 700);
  const text = frame.getByLabel(TEXT, { exact: true });
  await text.waitFor();
  return { mine, frame, text };
}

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
  test(`without blocks.write, ${kind} is only looked at, and the window says why`, async (t) => {
    const { mine, frame, text } = await lookedAt(t, source);
    await frame.locator("main svg").first().waitFor();

    assert.equal(await frame.getByText(en.onlyShown).count(), 1);
    assert.equal(await text.inputValue(), source);
    assert.equal(await text.evaluate((field) => (field as HTMLTextAreaElement).readOnly), true);
    assert.equal(await frame.getByText(studio.diagramDiagramLive).count(), 0);
    await text.press("ControlOrMeta+s");
    await mine.ask(frame, "command.run", { command: "save" });
    await quiet();

    const items = argsOf<{ items: Item[] }>(mine, "ui.setItems").at(-1)?.items ?? [];
    assert.equal(items.find((one) => one.id === "save")?.disabled, true);
    assert.equal(exportOff(items), false);
    for (const method of ["block.hold", "block.update"] as const)
      assert.equal(asked(mine, method).length, 0, method);
    assert.equal(await frame.getByRole("alert").count(), 0);
  });

test("with everything allowed, the window says nothing of permissions", async (t) => {
  const page = await diagramWindow(t);

  await eventually(async () => (await page.frame.locator("main svg").count()) > 0, "not drawn");
  assert.equal(await page.frame.getByText(en.onlyShown).count(), 0);
});
