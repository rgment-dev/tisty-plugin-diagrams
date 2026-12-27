import assert from "node:assert/strict";
import { type TestContext, test } from "node:test";
import type { Locator } from "playwright-core";
import words from "../../src/words/studio/en.json" with { type: "json" };
import { diagramWindow, eventually, quiet } from "../diagrams.ts";

const MAP = "mindmap\n  root((Share))\n    Cifrado\n      Frase\n    Servidor\n";
const NEW = words.diagramDiagramNewIdea;

async function opened(t: TestContext) {
  const page = await diagramWindow(t, { source: MAP });
  const { frame } = page;
  const palette = frame.getByRole("complementary", { name: words.diagramFlowPalette, exact: true });
  const toolbar = frame.getByRole("toolbar", { name: words.diagramFlowTools, exact: true });
  const chosen = frame.locator("#diagram-idea");
  const naming = frame.locator(
    `input[aria-label="${words.diagramDiagramIdea}"]:not(#diagram-idea)`,
  );
  const idea = (name: string) => frame.locator("[data-idea]").getByText(name, { exact: true });
  const named = async (name: string) => {
    await naming.fill(name);
    await naming.press("Enter");
    await naming.waitFor({ state: "detached" });
  };
  const reads = async (source: string) => {
    await eventually(
      async () => (await page.text.inputValue()) === source,
      `the text reads ${source}`,
    );
    await page.says(source === MAP ? null : source);
  };
  const has = async (part: string, yes = true) => {
    await eventually(
      async () => (await page.text.inputValue()).includes(part) === yes,
      `the text ${yes ? "has" : "lacks"} ${part}`,
    );
    const source = await page.text.inputValue();
    await page.says(source === MAP ? null : source);
  };
  const chooses = (name: string) =>
    eventually(async () => (await chosen.inputValue()) === name, `${name} is chosen`);
  return {
    ...page,
    idea,
    chosen,
    naming,
    named,
    reads,
    has,
    chooses,
    piece: (name: string) => palette.getByRole("button", { name, exact: true }),
    tool: (name: string) => toolbar.getByRole("button", { name, exact: true }),
  };
}

async function carried(from: Locator, ...through: Locator[]) {
  const mouse = from.page().mouse;
  const middle = async (one: Locator) => {
    const box = await one.boundingBox();
    assert.ok(box, "it is not on the screen");
    return [box.x + box.width / 2, box.y + box.height / 2] as const;
  };
  await mouse.move(...(await middle(from)));
  await mouse.down();
  for (const one of through) await mouse.move(...(await middle(one)), { steps: 4 });
  await mouse.up();
}

test("a mind map draws every idea itself and starts on the root", async (t) => {
  const page = await opened(t);

  assert.equal(await page.frame.locator("[data-idea]").count(), 4);
  assert.equal(await page.idea("Frase").isVisible(), true);
  assert.equal(await page.chosen.inputValue(), "Share");
  assert.equal(await page.tool(words.diagramFlowUndo).isDisabled(), true);
  assert.equal(await page.tool(words.diagramFlowDelete).isDisabled(), true);
});

test("a shape pressed in the palette goes under the chosen idea, named at once", async (t) => {
  const page = await opened(t);
  await page.idea("Servidor").click();

  await page.piece(words.diagramDiagramShapeCloud).click();
  await page.named("Nube");

  await page.reads(
    "mindmap\n  root((Share))\n    Cifrado\n      Frase\n    Servidor\n      )Nube(\n",
  );
});

test("a shape dragged from the palette goes under the idea it is let go on", async (t) => {
  const page = await opened(t);

  await carried(page.piece(words.diagramDiagramShapeSquare), page.idea("Frase"));
  await page.named("Clave");

  await page.reads(
    "mindmap\n  root((Share))\n    Cifrado\n      Frase\n        [Clave]\n    Servidor\n",
  );
});

test("the toolbar grows, prunes and undoes, and so do the undo and redo keys", async (t) => {
  const page = await opened(t);
  await page.idea("Cifrado").click();

  await page.tool(words.diagramDiagramAddChild).click();
  await page.named("Hoja");
  await page.has("      Frase\n      Hoja\n");
  await page.tool(words.diagramDiagramAddSibling).click();
  await page.named("Rama");
  await page.has("      Hoja\n      Rama\n");

  await page.tool(words.diagramFlowDelete).click();
  await page.has("Rama", false);
  await page.tool(words.diagramFlowUndo).click();
  await page.has("Rama");
  await page.idea("Rama").press("ControlOrMeta+z");
  await page.has("Rama", false);
  assert.ok(!(await page.text.inputValue()).includes(NEW));
  await page.idea("Hoja").press("ControlOrMeta+Shift+Z");
  await page.has("Rama");
  await page.idea("Hoja").press("ControlOrMeta+z");
  await page.has("Rama", false);
  await page.idea("Hoja").press("ControlOrMeta+y");
  await page.has("Rama");
});

test("Control and Z are left to the box while an idea is being named", async (t) => {
  const page = await opened(t);
  await page.piece(words.diagramDiagramShapeCloud).click();

  await page.naming.press("ControlOrMeta+z");
  await quiet();

  await page.has(`)${NEW}(`);
  assert.equal(await page.naming.count(), 1);
});

test("a shape let go over the toolbar or the palette puts nothing", async (t) => {
  const page = await opened(t);
  const shape = page.piece(words.diagramDiagramShapeSquare);

  await carried(shape, page.tool(words.diagramFlowZoomIn));
  await carried(shape, page.idea("Frase"), shape);
  await quiet();

  await page.reads(MAP);
  assert.equal(await page.naming.count(), 0);
  assert.deepEqual(page.writes(), []);
});

test("an idea pressed is chosen and renamed from the panel, into the text", async (t) => {
  const page = await opened(t);

  await page.idea("Cifrado").click();
  await page.chooses("Cifrado");
  await page.chosen.fill("Cifrado (24 palabras)");

  await page.reads(
    'mindmap\n  root((Share))\n    ("Cifrado (24 palabras)")\n      Frase\n    Servidor\n',
  );
});

test("the panel's field may be emptied without writing an idea with no words", async (t) => {
  const page = await opened(t);
  await page.idea("Servidor").click();
  await page.chooses("Servidor");

  await page.chosen.fill("");
  await quiet();
  assert.equal(await page.chosen.inputValue(), "");
  await page.reads(MAP);
  await page.chosen.fill("Worker");

  await page.reads("mindmap\n  root((Share))\n    Cifrado\n      Frase\n    Worker\n");
});

test("Enter adds a sibling and Tab a child, named right away over the chosen placeholder", async (t) => {
  const page = await opened(t);
  await page.idea("Cifrado").click();

  await page.idea("Cifrado").press("Enter");
  assert.equal(await page.naming.inputValue(), NEW);
  assert.deepEqual(
    await page.naming.evaluate((one: HTMLInputElement) => [
      document.activeElement === one,
      one.selectionStart,
      one.selectionEnd,
    ]),
    [true, 0, NEW.length],
  );
  await page.named("Visor");
  await page.reads("mindmap\n  root((Share))\n    Cifrado\n      Frase\n    Visor\n    Servidor\n");

  await page.idea("Visor").press("Tab");
  await page.naming.press("Escape");

  await page.reads(
    `mindmap\n  root((Share))\n    Cifrado\n      Frase\n    Visor\n      ${NEW}\n    Servidor\n`,
  );
});

test("Shift+Tab goes back idea by idea and out of the map, adding none", async (t) => {
  const page = await opened(t);
  const focused = () => page.frame.evaluate(() => document.activeElement?.textContent ?? "");
  const inMap = () => page.frame.evaluate(() => !!document.activeElement?.closest("[data-idea]"));
  await page.idea("Frase").click();

  await page.idea("Frase").press("Shift+Tab");
  assert.equal(await focused(), "Cifrado");
  await page.idea("Cifrado").press("Shift+Tab");
  assert.equal(await focused(), "Share");
  await page.idea("Share").press("Shift+Tab");

  assert.equal(await inMap(), false);
  await page.reads(MAP);
});

test("the keys act on the idea that has the focus, and Space chooses it", async (t) => {
  const page = await opened(t);
  await page.idea("Frase").click();
  await page.idea("Frase").press("Shift+Tab");

  await page.idea("Cifrado").press("Space");
  await page.chooses("Cifrado");
  await page.idea("Cifrado").press("Shift+Tab");
  await page.idea("Share").press("Tab");
  await page.named("Visor");

  await page.reads(`${MAP}    Visor\n`);
});

test("F2 on another idea chooses it, so leaving its name with Escape stays on it", async (t) => {
  const page = await opened(t);
  await page.idea("Frase").click();
  await page.idea("Frase").press("Shift+Tab");

  await page.idea("Cifrado").press("F2");
  assert.equal(await page.naming.inputValue(), "Cifrado");
  await page.naming.press("Escape");
  await page.naming.waitFor({ state: "detached" });

  await page.chooses("Cifrado");
  assert.equal(await page.frame.evaluate(() => document.activeElement?.textContent), "Cifrado");
});

test("Delete or Backspace takes the chosen idea with its branch, never the root", async (t) => {
  const page = await opened(t);

  await page.idea("Share").press("Delete");
  await quiet();
  await page.reads(MAP);
  await page.idea("Cifrado").click();
  await page.idea("Cifrado").press("Backspace");

  await page.reads("mindmap\n  root((Share))\n    Servidor\n");
  await page.chooses("Share");
});

test("Control and S put the words being typed for an idea in the text", async (t) => {
  const page = await opened(t);
  await page.idea("Servidor").dblclick();
  await page.naming.fill("Worker");
  assert.equal(await page.text.inputValue(), MAP);

  await page.naming.press("ControlOrMeta+s");

  const written = MAP.replace("Servidor", "Worker");
  await eventually(() => page.writes().length === 1, "not written");
  assert.deepEqual(page.writes(), [{ source: written }]);
  assert.equal(await page.text.inputValue(), written);
});

test("a double press renames, Escape leaves the words as they were and leaving the box keeps them", async (t) => {
  const page = await opened(t);

  await page.idea("Servidor").dblclick();
  await page.naming.fill("Worker");
  await page.naming.press("Escape");
  await page.naming.waitFor({ state: "detached" });
  await page.reads(MAP);

  await page.idea("Servidor").dblclick();
  await page.naming.fill("Worker");
  await page.naming.blur();

  await page.reads("mindmap\n  root((Share))\n    Cifrado\n      Frase\n    Worker\n");
});

test("the chosen idea takes another shape", async (t) => {
  const page = await opened(t);
  await page.idea("Servidor").click();
  const hexagon = page.chosen
    .locator("xpath=..")
    .getByRole("button", { name: words.diagramDiagramShapeHexagon, exact: true });

  await hexagon.click();

  await page.reads("mindmap\n  root((Share))\n    Cifrado\n      Frase\n    {{Servidor}}\n");
  assert.equal(await hexagon.getAttribute("aria-pressed"), "true");
});

test("an idea dragged onto another moves under it and stays chosen", async (t) => {
  const page = await opened(t);

  await carried(page.idea("Frase"), page.idea("Servidor"));

  await page.reads("mindmap\n  root((Share))\n    Cifrado\n    Servidor\n      Frase\n");
  await page.chooses("Frase");
});

test("Enter on a zoom button zooms and adds nothing, and Delete on Fit takes nothing", async (t) => {
  const page = await opened(t);
  await page.idea("Servidor").click();
  const wide = async () => (await page.idea("Servidor").boundingBox())?.width ?? 0;
  const before = await wide();

  await page.tool(words.diagramFlowZoomIn).press("Enter");
  await eventually(async () => (await wide()) > before, "it did not zoom");
  await page.tool(words.diagramFlowFit).press("Delete");
  await quiet();

  await page.reads(MAP);
  assert.equal(await page.naming.count(), 0);
});

test("the focus goes back to the chosen idea once one is deleted", async (t) => {
  const page = await opened(t);
  await page.idea("Servidor").click();

  await page.idea("Servidor").press("Delete");

  await page.chooses("Cifrado");
  await eventually(
    async () =>
      (await page.frame.evaluate(() => document.activeElement?.textContent)) === "Cifrado",
    "Cifrado has no focus",
  );
});

test("the chosen idea is followed by its words when the text is changed by hand", async (t) => {
  const page = await opened(t);
  await page.idea("Servidor").click();

  await page.text.fill("mindmap\n  root((Share))\n    Nueva\n    Cifrado\n    Servidor\n");

  await page.chooses("Servidor");
  assert.equal(
    await page.frame.locator('[data-idea][aria-pressed="true"]').textContent(),
    "Servidor",
  );
});

test("the map follows text typed by hand, and leaves one it cannot keep to Mermaid", async (t) => {
  const page = await opened(t);

  await page.text.fill("mindmap\n  root((Share))\n    Solo una");
  await page.idea("Solo una").waitFor();

  await page.text.fill("mindmap\n  Una\n Otra raíz");
  await eventually(
    async () => (await page.frame.locator("[data-idea]").count()) === 0,
    "the map stays",
  );
  assert.equal(await page.frame.getByLabel(words.diagramDiagramIdea, { exact: true }).count(), 0);
  await page.says("mindmap\n  Una\n Otra raíz");
});
