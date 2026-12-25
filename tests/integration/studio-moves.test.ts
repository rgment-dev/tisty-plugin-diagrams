import assert from "node:assert/strict";
import { type TestContext, test } from "node:test";
import { eventually, quiet } from "../diagrams.ts";
import { flowchart, say } from "../flowchart.ts";

const SOURCE =
  "flowchart LR\n  subgraph cli [Cliente]\n    A[Pide]\n  end\n  A --> B\n  C\n  %% tisty: cli 100 0 260 480\n  %% tisty: A 140 60\n  %% tisty: B 400 60\n  %% tisty: C 400 200";

const LANE =
  "flowchart LR\n  subgraph cli [Cliente]\n    A[Pide]\n  end\n  A --> B\n  %% tisty: cli 0 0 260 480\n  %% tisty: A 40 60\n  %% tisty: B 400 60\n";

const open = async (t: TestContext, source = SOURCE) => {
  const page = await flowchart(t, source);
  await page.node("A").waitFor();
  const ctrl = (id: string) =>
    page
      .node(id)
      .getByRole("button")
      .click({ modifiers: ["ControlOrMeta"] });
  const many = (count: number) =>
    page.frame.getByText(say.diagramFlowPickedMany.replace("{{name}}", String(count)));
  const chosen = () =>
    page.frame
      .locator(".react-flow__node.selected")
      .evaluateAll((all) => all.map((one) => one.getAttribute("data-id")).sort());
  return { ...page, ctrl, many, chosen };
};

test("a lane is drawn as it is sized, and its size written only once it is let go", async (t) => {
  const page = await open(t);
  await page.named("Cliente").click();
  const handle = page
    .wrapper("group:cli")
    .locator(".react-flow__resize-control.bottom.left.handle");
  const before = await page.wrapper("group:cli").boundingBox();
  assert.ok(before);

  await page.dragged(handle, { x: -110, y: 20 }, async () => {
    await eventually(
      async () => ((await page.wrapper("group:cli").boundingBox())?.width ?? 0) > before.width + 20,
      "not drawn wider",
    );
    await quiet();
    assert.equal(await page.read(), SOURCE);
    assert.equal(page.told(), null);
  });

  await page.has("%% tisty: cli -10 0 370 500");
});

test("a shape dragged inside its lane is written where it ends, the lane's corner added back", async (t) => {
  const page = await open(t);

  const from = await page.middle(page.node("A"));
  const scale = await page.zoom();

  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x - 2, from.y);
  await page.mouse.move(from.x - 2 - 10 * scale, from.y - 35 * scale, { steps: 5 });
  await page.mouse.up();

  await page.has("%% tisty: A 130 25");
});

test("a lane is moved with its shapes in it", async (t) => {
  const page = await open(t, LANE);
  assert.equal(
    await page
      .node("A")
      .evaluate((one) => one.closest(".react-flow__node")?.getAttribute("data-id")),
    "A",
  );
  await page.named("Cliente").click();

  await page.wrapper("group:cli").press("ArrowRight");

  await page.has(/%% tisty: cli [1-9]\d* 0 260 480/);
  await page.has(/%% tisty: A (4[1-9]|[5-9]\d) 60/);
  await page.has("%% tisty: B 400 60");
});

test("a shape chosen alone is chosen, and several together, never a lane among them", async (t) => {
  const page = await open(t);

  await page.pickNode("B");
  await page.ctrl("C");
  await page.many(2).waitFor();
  assert.deepEqual(await page.chosen(), ["B", "C"]);

  await page.pickNode("A");
  await page.field(say.diagramFlowText).waitFor();
  assert.equal(await page.field(say.diagramFlowText).inputValue(), "Pide");
  await eventually(async () => (await page.chosen()).join() === "A", "not A alone");

  await page.pickNode("B");
  await page.ctrl("C");
  await page.many(2).waitFor();
  await page
    .wrapper("group:cli")
    .click({ modifiers: ["ControlOrMeta"], position: { x: 20, y: 200 } });
  await quiet();
  assert.equal(await page.many(2).count(), 1);
  assert.equal(page.told(), null);
});
