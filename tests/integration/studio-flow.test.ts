import assert from "node:assert/strict";
import { test } from "node:test";
import { eventually, quiet } from "../diagrams.ts";
import { flowchart, say } from "../flowchart.ts";

const FLOW =
  "flowchart LR\n  A[Inicio] --> B{¿Pago?}\n  B -->|sí| C(Cobro)\n  subgraph g1 [Caja]\n    C\n  end\n  C --> D --> E\n";
const UNJOINED = FLOW.replace("  A[Inicio] --> B{¿Pago?}\n", "  A[Inicio]\n  B{¿Pago?}\n");

test("every node, arrow and lane is drawn beside the palette, and a choice is asked for", async (t) => {
  const page = await flowchart(t, FLOW);

  assert.equal(await page.frame.locator("[data-node]").count(), 5);
  await eventually(
    async () => (await page.frame.locator(".react-flow__edge").count()) === 4,
    "not four arrows",
  );
  assert.equal(await page.named("Caja").isVisible(), true);
  assert.equal(await page.pickHint.isVisible(), true);
  assert.equal(await page.piece(say.diagramFlowShapePerson).isVisible(), true);
});

test("a node is renamed and reshaped from the panel, where its words are written", async (t) => {
  const page = await flowchart(t, FLOW);
  await page.pickNode("B");

  await page.field(say.diagramFlowText).fill("¿Pagó?");
  await page.field(say.diagramFlowText).blur();
  await page.has("B{¿Pagó?}");
  await page.field(say.diagramFlowShape).selectOption("hexagon");

  await page.is(FLOW.replace("B{¿Pago?}", "B{{¿Pagó?}}"));
});

test("a node is renamed in place with a double click, and Escape leaves it as it was", async (t) => {
  const page = await flowchart(t, FLOW);
  const field = page.node("A").getByRole("textbox");

  await page.node("A").getByRole("button").dblclick();
  await field.fill("Comienzo");
  await field.press("Enter");
  await page.is(FLOW.replace("A[Inicio]", "A[Comienzo]"));

  await page.node("A").getByRole("button").dblclick();
  await field.press("Escape");
  await field.waitFor({ state: "detached" });
  await page.stays(FLOW.replace("A[Inicio]", "A[Comienzo]"));
});

test("a name being typed is put in the text on Ctrl+S, in place and in the panel", async (t) => {
  const page = await flowchart(t, FLOW);
  const field = page.node("A").getByRole("textbox");
  await page.node("A").getByRole("button").dblclick();
  await field.fill("Comienzo");
  assert.equal(await page.read(), FLOW);

  await field.press("ControlOrMeta+s");
  await eventually(() => page.writes().length === 1, "not written");
  assert.equal(page.writes()[0].source, FLOW.replace("A[Inicio]", "A[Comienzo]"));

  await page.pickNode("A");
  const said = page.field(say.diagramFlowText);
  await said.fill("Partida");
  await said.press("ControlOrMeta+s");
  await eventually(() => page.writes().length === 2, "not written again");
  assert.equal(page.writes()[1].source, FLOW.replace("A[Inicio]", "A[Partida]"));
  assert.equal(await page.read(), page.writes()[1].source);
});

test("a shape from the palette lands in the chart, writes where everything stands, and is named", async (t) => {
  const page = await flowchart(t, FLOW);

  await page.piece(say.diagramFlowShapePerson).click();
  await page.node("n1").getByRole("textbox").fill("Cliente");
  await page.node("n1").getByRole("textbox").press("Enter");

  await page.has('  n1@{ shape: person, label: "Cliente" }\n');
  for (const id of ["A", "B", "C", "D", "E", "n1"]) await page.has(`%% tisty: ${id} `);
});

test("a shape dragged from the palette is dropped onto the canvas, and nowhere else", async (t) => {
  const page = await flowchart(t, FLOW);
  const cloud = page.piece(say.diagramFlowShapeCloud);
  const carry = async (to: { x: number; y: number }) => {
    const from = await page.middle(cloud);
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(to.x, to.y, { steps: 5 });
    await page.mouse.up();
  };

  await carry(await page.middle(page.text));
  await carry(await page.middle(page.toolbar));
  await page.stays(FLOW);

  const home = await page.middle(cloud);
  await page.mouse.move(home.x, home.y);
  await page.mouse.down();
  await page.mouse.move(home.x + 12, home.y + 8, { steps: 5 });
  await page.mouse.up();
  await page.stays(FLOW);

  await carry(await page.middle(page.frame.locator(".react-flow")));
  await page.has(`  n1@{ shape: cloud, label: "${say.diagramFlowShapeCloud}" }\n`);
  await quiet();
  assert.equal((await page.read()).match(/@\{/g)?.length, 1);
});

test("a shape nudged with the arrow keys has where everything stands written", async (t) => {
  const page = await flowchart(t, FLOW);
  await page.pickNode("A");

  await page.wrapper("A").press("ArrowRight");

  await page.has(/%% tisty: A -?\d+ -?\d+/);
  for (const id of ["B", "C", "D", "E"]) await page.has(`%% tisty: ${id} `);
});

test("an arrow let go on nothing makes a joined shape, and one let go on a shape joins it", async (t) => {
  const page = await flowchart(t, FLOW);
  const pull = async (from: string, ...through: { x: number; y: number }[]) => {
    await page.node(from).hover();
    const dot = await page.middle(page.node(from).locator(".react-flow__handle-right"));
    await page.mouse.move(dot.x, dot.y);
    await page.mouse.down();
    for (const at of through) await page.mouse.move(at.x, at.y, { steps: 8 });
    await page.mouse.up();
  };
  const pane = await page.frame.locator(".react-flow").boundingBox();
  assert.ok(pane);
  const nothing = { x: pane.x + pane.width / 2, y: pane.y + pane.height - 60 };

  await pull("E", nothing);
  await page.node("n1").getByRole("textbox").fill("Envío");
  await page.node("n1").getByRole("textbox").press("Enter");
  await page.has("  E --> n1[Envío]\n");

  await pull("E", await page.middle(page.node("A")));
  await page.has("  E --> A\n");

  const before = await page.read();
  await pull("D", nothing, await page.middle(page.node("D")));
  await page.stays(before);
});

test("an arrow is labelled in place with a double click, and its kind changed from the panel", async (t) => {
  const page = await flowchart(t, FLOW);
  const field = page.frame.locator(".react-flow").getByRole("textbox", {
    name: say.diagramFlowLabel,
  });

  await page.named("sí").dblclick();
  await field.fill("pagó");
  await field.press("Enter");
  await page.is(FLOW.replace("B -->|sí| C", "B -->|pagó| C"));

  await page.frame.locator(".react-flow__edge").first().dispatchEvent("dblclick");
  await field.fill("empieza");
  await field.press("Enter");
  await page.has("A[Inicio] -->|empieza| B");

  await page.named("empieza").click();
  await page.field(say.diagramFlowArrow).selectOption("-.->");
  await page.has("A[Inicio] -.->|empieza| B");
});

test("the text stays as written when a name is kept as it was", async (t) => {
  const worded = FLOW.replace("B -->|sí| C", "B -- sí --> C").replace("A[Inicio]", 'A["Inicio"]');
  const page = await flowchart(t, worded);
  const label = page.frame.locator(".react-flow").getByRole("textbox", {
    name: say.diagramFlowLabel,
  });

  await page.named("sí").dblclick();
  await label.fill("sí");
  await label.press("Enter");
  await label.waitFor({ state: "detached" });
  await page.node("A").getByRole("button").dblclick();
  await page.node("A").getByRole("textbox").blur();
  await page.node("A").getByRole("textbox").waitFor({ state: "detached" });

  await page.stays(worded);
});

test("Delete takes out what is chosen, but not while typing or on the toolbar's buttons", async (t) => {
  const page = await flowchart(t, FLOW);
  await page.named("A → B").click();

  await page.field(say.diagramFlowLabel).press("Delete");
  await page.tool(say.diagramFlowRelaid).press("Backspace");
  await page.stays(FLOW);

  await page.named("A → B").press("Delete");
  await page.is(UNJOINED);

  await page.pickNode("E");
  await page.wrapper("E").press("Backspace");
  await page.stays(UNJOINED);
});

test("one link of a chain is not taken out, and the panel and the toolbar say why", async (t) => {
  const page = await flowchart(t, FLOW);
  await page.named("A → B").click();

  await page.tool(say.diagramFlowArrowThick).click();
  await page.has("A[Inicio] ==> B");
  assert.equal(await page.tool(say.diagramFlowArrowThick).getAttribute("aria-pressed"), "true");

  await page.named("C → D").click();
  const remove = page.named(say.diagramFlowRemoveEdge);
  assert.equal(await remove.isDisabled(), true);
  assert.equal(await remove.getAttribute("title"), say.diagramFlowChained);
  assert.equal(await page.tool(say.diagramFlowDelete).isDisabled(), true);
  assert.equal(
    await page.tool(say.diagramFlowDelete).getAttribute("title"),
    say.diagramFlowChained,
  );
});

test("a lane is added sized, renamed, given a shape, and taken apart", async (t) => {
  const page = await flowchart(t, FLOW);

  await page.piece(say.diagramFlowLaneColumn).click();
  await page.has(`  subgraph g2 [${say.diagramFlowNewLane}]\n  end`);
  await page.has(/%% tisty: g2 -?\d+ -?\d+ 260 480/);
  await page.named(say.diagramFlowNewLane).click();
  assert.equal(await page.field(say.diagramFlowText).isVisible(), true);

  await page.tool(say.diagramFlowRelaid).click();
  await page.has(/%% tisty: A \d+ \d+\n/);

  await page.named("Caja").click({ position: { x: 2, y: 9 } });
  await page.field(say.diagramFlowText).fill("Caja fuerte");
  await page.field(say.diagramFlowText).blur();
  await page.has("[Caja fuerte]");

  await page.pickNode("A");
  await page.field(say.diagramFlowGroup).selectOption("g1");
  await page.has("    C\n    A\n  end");

  await page.named("Caja fuerte").click({ position: { x: 2, y: 19 } });
  await page.named(say.diagramFlowUngroup).click();
  await eventually(async () => !(await page.read()).includes("[Caja fuerte]"), "still there");
  await page.says(await page.read());
});

test("a choice is forgotten when the empty canvas is pressed", async (t) => {
  const page = await flowchart(t, FLOW);
  await page.pickNode("A");
  await page.pickHint.waitFor({ state: "detached" });

  await page.frame.locator(".react-flow__pane").click({ position: { x: 8, y: 8 } });

  await page.pickHint.waitFor();
});

test("what the window changed is undone and redone, by the toolbar and by the keys", async (t) => {
  const page = await flowchart(t, FLOW);
  const undo = page.tool(say.diagramFlowUndo);
  assert.equal(await undo.isDisabled(), true);

  await page.piece(say.diagramFlowShapeCloud).click();
  await page.node("n1").getByRole("textbox").press("Escape");
  await page.has("n1@{");

  await undo.click();
  await page.is(FLOW);
  await page.tool(say.diagramFlowRedo).click();
  await page.has("n1@{");
  await page.wrapper("A").press("ControlOrMeta+z");
  await page.is(FLOW);
  await page.wrapper("A").press("ControlOrMeta+Shift+z");
  await page.has("n1@{");

  await page.text.fill(FLOW);
  await page.is(FLOW);
  assert.equal(await undo.isDisabled(), true);
});

test("what is chosen is duplicated, coloured and deleted from the toolbar", async (t) => {
  const page = await flowchart(t, FLOW);
  await page.pickNode("A");

  await page.tool(say.diagramFlowDuplicate).click();
  await page.has("  n1[Inicio]\n");
  await page.wrapper("n1").press("Meta+d");
  await page.has("  n2[Inicio]\n");

  await page.tool(say.diagramFlowFill).click();
  await page.named(say.diagramColorGreen).click();
  await page.has("  style n2 fill:#dcfce7,color:#14532d");
  await page.tool(say.diagramFlowLine).click();
  await page.named(say.diagramColorRed).click();
  await page.has("  style n2 fill:#dcfce7,color:#14532d,stroke:#dc2626");
  await page.tool(say.diagramFlowFill).click();
  await page.named(say.diagramFlowNoColor).click();
  await page.has("  style n2 stroke:#dc2626");

  await page.tool(say.diagramFlowDelete).click();
  await eventually(async () => !(await page.read()).includes("n2"), "still there");
  await page.says(await page.read());
});

test("several shapes are chosen with Ctrl and lined up, and a chain keeps them from going", async (t) => {
  const page = await flowchart(t, FLOW);
  await page.pickNode("D");
  await page
    .node("E")
    .getByRole("button")
    .click({ modifiers: ["ControlOrMeta"] });
  await page.frame.getByText(say.diagramFlowPickedMany.replace("{{name}}", "2")).waitFor();

  await page.tool(say.diagramFlowAlignTop).click();

  await page.has("%% tisty: D ");
  const now = await page.read();
  const [d, e] = ["D", "E"].map(
    (id) => now.match(new RegExp(`%% tisty: ${id} -?\\d+ (-?\\d+)`))?.[1],
  );
  assert.ok(d !== undefined);
  assert.equal(d, e);
  assert.equal(await page.tool(say.diagramFlowDelete).isDisabled(), true);
});

test("the chart is laid out again running another way, from its own menu", async (t) => {
  const page = await flowchart(t, FLOW);

  await page.tool(say.diagramFlowRelaid).click();
  await page.named(say.diagramFlowDown).click();
  await page.has(/^flowchart TB\n/);
  await page.has("%% tisty: A ");
  assert.equal(await page.named(say.diagramFlowDown).count(), 0);

  await page.tool(say.diagramFlowUndo).click();
  await page.is(FLOW);
});

test("the chart lays itself out after every change while asked, and keeps the places once let go", async (t) => {
  const page = await flowchart(t, `${FLOW}  %% tisty: A 300 100\n`);
  const auto = page.tool(say.diagramFlowAuto);
  assert.equal(await auto.getAttribute("aria-pressed"), "false");

  await auto.click();
  await page.has("  %% tisty: auto\n");
  assert.equal(await auto.getAttribute("aria-pressed"), "true");
  assert.doesNotMatch(await page.read(), /%% tisty: [A-E] /);

  await page.piece(say.diagramFlowShapeCloud).click();
  await page.node("n1").getByRole("textbox").press("Escape");
  await page.has("n1@{");
  assert.doesNotMatch(await page.read(), /%% tisty: n1 /);

  await auto.click();
  for (const id of ["A", "B", "C", "D", "E", "n1"]) await page.has(`%% tisty: ${id} `);
  assert.ok(!(await page.read()).includes("%% tisty: auto"));
});

test("the colours close with Escape or a press elsewhere", async (t) => {
  const page = await flowchart(t, FLOW);
  await page.pickNode("A");
  const swatches = page.frame.getByRole("group", { name: say.diagramFlowFill });

  await page.tool(say.diagramFlowFill).click();
  await swatches.waitFor();
  await page.named(say.diagramColorBlue).press("Escape");
  await swatches.waitFor({ state: "detached" });

  await page.tool(say.diagramFlowFill).click();
  await swatches.waitFor();
  await page.frame.locator(".react-flow__pane").dispatchEvent("pointerdown");
  await swatches.waitFor({ state: "detached" });
  await page.stays(FLOW);
});

test("a flowchart the window cannot keep is left as Mermaid draws it", async (t) => {
  const page = await flowchart(t, "flowchart LR\n  A --> B\n  subgraph g\n    A\n");

  await page.frame
    .getByRole("region", { name: say.diagramDiagramCanvas })
    .locator(".diagram-drawn svg")
    .waitFor();
  assert.equal(await page.frame.locator("[data-node]").count(), 0);
  assert.equal(await page.pickHint.count(), 0);
});
