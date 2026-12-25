import assert from "node:assert/strict";
import type { TestContext } from "node:test";
import type { Locator } from "playwright-core";
import words from "../src/words/studio/en.json" with { type: "json" };
import { diagramWindow, eventually, quiet, resized } from "./diagrams.ts";

export const say = words;

export async function flowchart(t: TestContext, source: string) {
  const page = await diagramWindow(t, { source });
  const { frame } = page;
  await frame.page().setViewportSize({ width: 1600, height: 1100 });
  await resized(frame, 1400, 900);
  const mouse = frame.page().mouse;
  const node = (id: string) => frame.locator(`[data-node="${id}"]`);
  const text = () => page.text.inputValue();
  const told = () => page.holds();
  const agrees = async () => {
    const now = await text();
    await page.says(now === source ? null : now);
  };
  const is = async (wanted: string) => {
    await eventually(async () => (await text()) === wanted, "the words differ").catch(async () =>
      assert.equal(await text(), wanted),
    );
    await agrees();
  };
  const has = async (wanted: string | RegExp) => {
    const found = (now: string) =>
      typeof wanted === "string" ? now.includes(wanted) : wanted.test(now);
    await eventually(async () => found(await text()), `no ${wanted}`).catch(async () =>
      assert.fail(`no ${wanted} in ${JSON.stringify(await text())}`),
    );
    await agrees();
  };
  const stays = async (wanted: string) => {
    await quiet();
    await is(wanted);
  };
  const middle = async (one: Locator) => {
    const box = await one.boundingBox();
    assert.ok(box, "not on screen");
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  };
  const zoom = () =>
    frame
      .locator(".react-flow__viewport")
      .evaluate((one) => new DOMMatrixReadOnly(getComputedStyle(one).transform).a);
  const dragged = async (
    one: Locator,
    by: { x: number; y: number },
    held?: () => Promise<void>,
  ) => {
    const from = await middle(one);
    const scale = await zoom();
    await mouse.move(from.x, from.y);
    await mouse.down();
    await mouse.move(from.x + by.x * scale, from.y + by.y * scale, { steps: 5 });
    await held?.();
    await mouse.up();
  };
  const toolbar = frame.getByRole("toolbar", { name: say.diagramFlowTools });
  const palette = frame.getByRole("complementary", { name: say.diagramFlowPalette });
  return {
    ...page,
    mouse,
    node,
    wrapper: (id: string) => frame.locator(`.react-flow__node[data-id="${id}"]`),
    pickNode: (id: string) => node(id).getByRole("button").click(),
    named: (name: string) => frame.getByRole("button", { name, exact: true }),
    field: (name: string) => frame.getByLabel(name, { exact: true }),
    tool: (name: string) => toolbar.getByRole("button", { name, exact: true }),
    toolbar,
    palette,
    piece: (name: string) => palette.getByRole("button", { name, exact: true }),
    pickHint: frame.getByText(say.diagramFlowPick),
    read: text,
    told,
    is,
    has,
    stays,
    middle,
    dragged,
    zoom,
  };
}
