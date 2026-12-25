import assert from "node:assert/strict";
import { type TestContext, test } from "node:test";
import { chromium, type Locator } from "playwright-core";
import words from "../../src/words/studio/en.json" with { type: "json" };
import { diagramWindow, eventually, FLOW, quiet } from "../diagrams.ts";

const MAC = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)";
const WINDOWS = "Mozilla/5.0 (Windows NT 10.0; Win64; x64)";
const MAP = "mindmap\n  root((Share))\n    Cifrado\n";

interface Held {
  readonly key: string;
  readonly code?: string;
  readonly ctrlKey?: boolean;
  readonly metaKey?: boolean;
  readonly shiftKey?: boolean;
  readonly altKey?: boolean;
}

async function on(t: TestContext, agent: string, source: string) {
  const launch = chromium.launch.bind(chromium);
  t.mock.method(chromium, "launch", async (how?: Parameters<typeof launch>[0]) => {
    const browser = await launch(how);
    const open = browser.newPage.bind(browser);
    browser.newPage = () => open({ userAgent: agent });
    return browser;
  });
  const page = await diagramWindow(t, { source });
  await page.frame.evaluate((said) => {
    Object.defineProperty(navigator, "userAgent", { configurable: true, get: () => said });
  }, agent);
  return page;
}

const pressed = (target: Locator, held: Held) =>
  target.evaluate((one, keys) => {
    one.dispatchEvent(new KeyboardEvent("keydown", { ...keys, bubbles: true, cancelable: true }));
  }, held);

async function reading(page: Awaited<ReturnType<typeof on>>, source: string, first: string) {
  await eventually(async () => (await page.text.inputValue()) === source, `it reads ${source}`);
  await page.says(source === first ? null : source);
}

async function canvasOn(t: TestContext, agent: string) {
  const page = await on(t, agent, FLOW);
  const shapes = page.frame.locator(".react-flow__node");
  await shapes.first().click();
  const duplicate = page.frame
    .getByRole("toolbar", { name: words.diagramFlowTools, exact: true })
    .getByRole("button", { name: words.diagramFlowDuplicate, exact: true });
  await duplicate.click();
  await eventually(async () => (await shapes.count()) === 3, "not duplicated");
  const copied = await page.text.inputValue();
  const press = (held: Held) => pressed(shapes.first(), held);
  const reads = (source: string) => reading(page, source, FLOW);
  const stays = async (source: string) => {
    await quiet();
    await reads(source);
  };
  const acted = async (held: Held) => {
    const before = await page.text.inputValue();
    await press(held);
    await eventually(async () => (await page.text.inputValue()) !== before, "nothing was done");
    const after = await page.text.inputValue();
    await reads(after);
    return after;
  };
  return { ...page, shapes, copied, press, reads, stays, acted };
}

async function mapOn(t: TestContext, agent: string) {
  const page = await on(t, agent, MAP);
  const root = page.frame.locator('[data-idea=""]');
  const field = page.frame.locator("#diagram-idea");
  await field.fill("One");
  const one = MAP.replace("Share", "One");
  await reading(page, one, MAP);
  await field.fill("Two");
  const two = MAP.replace("Share", "Two");
  await reading(page, two, MAP);
  const press = (held: Held) => pressed(root, held);
  const reads = (source: string) => reading(page, source, MAP);
  const stays = async (source: string) => {
    await quiet();
    await reads(source);
  };
  return { ...page, one, two, press, reads, stays };
}

test("on a Mac the canvas keys answer Cmd and leave Control alone", async (t) => {
  const page = await canvasOn(t, MAC);
  await page.press({ key: "z", metaKey: true });
  await page.reads(FLOW);
  await page.press({ key: "y", metaKey: true });
  await page.reads(page.copied);
  await page.shapes.first().click();

  await page.press({ key: "z", ctrlKey: true });
  await page.press({ key: "d", ctrlKey: true });
  await page.stays(page.copied);
  await page.press({ key: "z", metaKey: true });
  await page.reads(FLOW);
  await page.press({ key: "y", ctrlKey: true });
  await page.stays(FLOW);
  await page.press({ key: "y", metaKey: true });
  await page.reads(page.copied);

  await page.shapes.first().click();
  await page.press({ key: "d", metaKey: true });
  await eventually(async () => (await page.shapes.count()) === 4, "not duplicated");
});

const LAYOUTS = [
  {
    name: "on Windows the canvas keys answer Control",
    agent: WINDOWS,
    undo: { key: "z", ctrlKey: true },
    redo: { key: "y", ctrlKey: true },
    duplicate: { key: "d", ctrlKey: true },
  },
  {
    name: "on a Russian Mac the canvas follows the key pressed with Cmd",
    agent: MAC,
    undo: { key: "я", code: "KeyZ", metaKey: true },
    redo: { key: "Я", code: "KeyZ", metaKey: true, shiftKey: true },
    duplicate: { key: "в", code: "KeyD", metaKey: true },
  },
  {
    name: "on Thai Windows the canvas follows the key pressed with Control, where Y writes a vowel sign",
    agent: WINDOWS,
    undo: { key: "ผ", code: "KeyZ", ctrlKey: true },
    redo: { key: "ั", code: "KeyY", ctrlKey: true },
    duplicate: { key: "ก", code: "KeyD", ctrlKey: true },
  },
];

for (const { name, agent, undo, redo, duplicate } of LAYOUTS)
  test(name, async (t) => {
    const page = await canvasOn(t, agent);

    assert.equal(await page.acted(undo), FLOW);
    assert.equal(await page.acted(redo), page.copied);
    await page.shapes.first().click();
    await page.acted(duplicate);
    await eventually(async () => (await page.shapes.count()) === 4, "not duplicated");
  });

test("Option on a Mac leaves the canvas alone, though it writes a Greek letter", async (t) => {
  const page = await canvasOn(t, MAC);
  await page.shapes.first().click();

  await page.press({ key: "Ω", code: "KeyZ", metaKey: true, altKey: true });
  await page.press({ key: "∂", code: "KeyD", metaKey: true, altKey: true });

  await page.stays(page.copied);
  assert.equal(await page.shapes.count(), 3);
});

test("Option on a Mac leaves the Ideas map alone", async (t) => {
  const page = await mapOn(t, MAC);

  await page.press({ key: "Ω", code: "KeyZ", metaKey: true, altKey: true });

  await page.stays(page.two);
});

test("on a Mac the Ideas map's undo and redo answer Cmd and leave Control alone", async (t) => {
  const page = await mapOn(t, MAC);

  await page.press({ key: "z", ctrlKey: true });
  await page.stays(page.two);
  await page.press({ key: "z", metaKey: true });
  await page.reads(page.one);
  await page.press({ key: "y", ctrlKey: true });
  await page.stays(page.one);
  await page.press({ key: "y", metaKey: true });
  await page.reads(page.two);
});

const HISTORIES = [
  {
    name: "on Windows the Ideas map's undo and redo answer Control",
    agent: WINDOWS,
    undo: { key: "z", ctrlKey: true },
    redo: { key: "y", ctrlKey: true },
  },
  {
    name: "on a Russian Mac the Ideas map follows the key pressed with Cmd",
    agent: MAC,
    undo: { key: "я", code: "KeyZ", metaKey: true },
    redo: { key: "н", code: "KeyY", metaKey: true },
  },
  {
    name: "on Thai Windows the Ideas map follows the key pressed with Control",
    agent: WINDOWS,
    undo: { key: "ผ", code: "KeyZ", ctrlKey: true },
    redo: { key: "ั", code: "KeyY", ctrlKey: true },
  },
];

for (const { name, agent, undo, redo } of HISTORIES)
  test(name, async (t) => {
    const page = await mapOn(t, agent);

    await page.press(undo);
    await page.reads(page.one);
    await page.press(redo);
    await page.reads(page.two);
  });
