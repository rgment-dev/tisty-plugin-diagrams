import assert from "node:assert/strict";
import { type TestContext, test } from "node:test";
import type { Locator } from "playwright-core";
import words from "../../src/words/studio/en.json" with { type: "json" };
import { diagramWindow, eventually, quiet, resized } from "../diagrams.ts";

const CLASSES =
  "classDiagram\n  class Animal {\n    +String name\n  }\n  class Duck\n  Animal <|-- Duck : hereda\n";
const PLACED = `${CLASSES}  %% tisty: Animal 10 20\n  %% tisty: Duck 10 200\n`;
const APART = `${CLASSES}  %% tisty: Animal 10 20\n  %% tisty: Duck 300 200\n`;

async function opened(t: TestContext, source = CLASSES) {
  const page = await diagramWindow(t, { source });
  const { frame, text } = page;
  await frame.page().setViewportSize({ width: 1600, height: 1300 });
  await resized(frame, 1400, 1100);
  const card = (name: string) => frame.locator(`[data-node="${name}"]`);
  const node = (name: string) => frame.locator(".react-flow__node").filter({ has: card(name) });
  const lane = (name: string) => frame.locator(`[data-lane="group:${name}"]`);
  const reads = async (expected: string | RegExp | ((now: string) => boolean)) => {
    let now = "";
    await eventually(
      async () => {
        now = await text.inputValue();
        if (typeof expected === "string") return now === expected;
        return expected instanceof RegExp ? expected.test(now) : expected(now);
      },
      `the text does not read ${String(expected)}`,
    );
    await page.says(now === source ? null : now);
    return now;
  };
  const field = (label: string) => frame.getByLabel(label, { exact: true });
  return {
    ...page,
    card,
    node,
    lane,
    reads,
    field,
    pick: (name: string) => card(name).getByRole("button").click(),
    alsoPick: (name: string) =>
      card(name)
        .getByRole("button")
        .click({ modifiers: ["ControlOrMeta"] }),
    naming: (name: string) => card(name).getByRole("textbox"),
    palette: (name: string) =>
      frame
        .getByRole("complementary", { name: words.diagramFlowPalette, exact: true })
        .getByRole("button", { name, exact: true }),
    tool: (name: string) =>
      frame
        .getByRole("toolbar", { name: words.diagramFlowTools })
        .getByRole("button", { name, exact: true }),
    async leave(label: string, value: string) {
      await field(label).fill(value);
      await field(label).blur();
    },
    async pull(from: string, to: string | null) {
      await card(from).hover();
      const dot = await card(from).locator(".react-flow__handle-right").boundingBox();
      assert.ok(dot);
      const pane = await frame.locator(".react-flow__pane").boundingBox();
      const under = to === null ? null : await card(to).boundingBox();
      assert.ok(pane);
      const end = under
        ? { x: under.x + under.width / 2, y: under.y + under.height / 2 }
        : { x: pane.x + pane.width - 90, y: pane.y + pane.height - 90 };
      const { mouse } = frame.page();
      await mouse.move(dot.x + 2, dot.y + dot.height / 2);
      await mouse.down();
      await mouse.move(end.x, end.y, { steps: 8 });
      await mouse.up();
    },
  };
}

const value = (field: Locator) => field.inputValue();
const placeOf = (said: string, name: string) =>
  Number(said.match(new RegExp(`%% tisty: ${name} (-?\\d+)`))?.[1]);

test("each class is a card with its members, and the panel asks for a choice", async (t) => {
  const page = await opened(t);

  await page.card("Animal").getByText("+String name", { exact: true }).waitFor();
  assert.equal(await page.frame.locator("[data-node]").count(), 2);
  await page.frame.getByText(words.diagramClassPick, { exact: true }).waitFor();
  assert.equal(page.holds(), null);
});

test("a class renamed from the panel is renamed everywhere it is named", async (t) => {
  const page = await opened(t);
  await page.pick("Animal");

  await page.leave(words.diagramSchemaName, "Ser");

  await page.reads(CLASSES.replace(/Animal/g, "Ser"));
});

test("members are added, rewritten and removed, a class without braces getting them", async (t) => {
  const page = await opened(t);
  await page.pick("Duck");

  await page.button(words.diagramClassAddMethod).click();
  await page.reads(
    CLASSES.replace("  class Duck\n", `  class Duck {\n    ${words.diagramClassNewMethod}\n  }\n`),
  );

  await page.pick("Animal");
  await page.leave(words.diagramClassAttribute, "+int edad");
  await page.button(words.diagramClassAddAttribute).click();
  await page.reads((now) =>
    now.includes(`    +int edad\n    ${words.diagramClassNewAttribute}\n  }`),
  );

  await page.button(words.diagramClassRemoveMember).first().click();
  await page.reads((now) => !now.includes("+int edad"));
});

test("a dot dragged to another class relates them, and the panel gives a kind, ends and words", async (t) => {
  const page = await opened(t, "classDiagram\n  class A\n  class B\n");

  await page.pull("A", "B");
  await page.reads(/^classDiagram\n {2}class A\n {2}class B\n {2}A --> B\n/);

  await page.field(words.diagramClassKind).selectOption("*--");
  await page.leave(`${words.diagramClassCard} · A`, "1");
  await page.leave(`${words.diagramClassCard} · B`, "many");
  await page.leave(words.diagramFlowLabel, "tiene");

  await page.reads((now) => now.includes('  A "1" --* "many" B : tiene\n'));
});

test("a class from the palette is named at once, and Delete takes the chosen one", async (t) => {
  const page = await opened(t);

  await page.palette(words.diagramClassInterface).click();
  const name = page.naming(`${words.diagramClassNew}1`);
  await name.fill("Volador");
  await name.press("Enter");
  const made = await page.reads((now) =>
    now.includes("  class Volador\n  <<interface>> Volador\n"),
  );
  assert.match(made, /%% tisty: Volador -?\d+ -?\d+/);

  await page.pick("Duck");
  await page.card("Duck").getByRole("button").press("Delete");
  await page.reads((now) => !/Duck/.test(now));
});

test("a relation let go on nothing makes a related class, and on its own class none", async (t) => {
  const page = await opened(t);

  await page.pull("Duck", null);
  await page.naming(`${words.diagramClassNew}1`).press("Escape");
  const before = await page.reads((now) => now.includes(`  Duck --> ${words.diagramClassNew}1\n`));

  await page.pull("Duck", "Duck");
  await quiet();
  assert.equal(await value(page.text), before);
  assert.equal(page.holds(), before);
});

test("the panel changes a class's kind and a member's visibility", async (t) => {
  const page = await opened(t);
  await page.pick("Animal");

  await page.field(words.diagramClassSort).selectOption("abstract");
  await page.reads((now) => now.includes("  <<abstract>> Animal\n"));
  await page.field(words.diagramClassVisibility).selectOption("-");
  await page.reads((now) => now.includes("    -String name\n"));
  await page.field(words.diagramClassSort).selectOption("");
  await page.reads((now) => !now.includes("<<abstract>>"));
});

test("the toolbar changes a relation's kind, its head kept at the same class", async (t) => {
  const page = await opened(t, "classDiagram\n  class A\n  class B\n  B --|> A\n");
  await page.button("B → A").click();

  const inherits = page.tool(words.diagramClassInherits);
  await eventually(
    async () => (await inherits.getAttribute("aria-pressed")) === "true",
    "not pressed",
  );
  await page.tool(words.diagramClassComposes).click();
  await page.reads((now) => now.includes("  B --* A\n"));
  await page.tool(words.diagramClassAssociates).click();
  await page.reads((now) => now.includes("  B --> A\n"));
});

test("a class renamed in place keeps where it stands, and that is undone", async (t) => {
  const page = await opened(t, PLACED);

  await page.card("Animal").getByRole("button").dblclick();
  const name = page.naming("Animal");
  await name.fill("Ser");
  await name.press("Enter");
  const renamed = await page.reads((now) => now.includes("%% tisty: Ser 10 20"));
  assert.ok(renamed.includes("Ser <|-- Duck"));

  await page.tool(words.diagramFlowUndo).click();
  await page.reads((now) => now.includes("%% tisty: Animal 10 20"));
});

test("several classes are chosen, lined up, coloured and laid out again", async (t) => {
  const page = await opened(t, APART);
  await page.pick("Animal");
  await page.alsoPick("Duck");
  await page.frame
    .getByText(words.diagramFlowPickedMany.replace("{{name}}", "2"), { exact: true })
    .waitFor();

  await page.tool(words.diagramFlowAlignLeft).click();
  await page.reads((now) => now.includes("%% tisty: Duck 10 200"));
  await page.tool(words.diagramFlowFill).click();
  await page.button(words.diagramColorBlue).click();
  await page.reads(
    (now) =>
      now.includes("  style Animal fill:#dbeafe,color:#1e3a8a\n") &&
      now.includes("  style Duck fill:#dbeafe,color:#1e3a8a\n"),
  );

  await page.tool(words.diagramFlowRelaid).click();
  const laid = await page.reads((now) => !now.includes("%% tisty: Duck 10 200"));
  assert.match(laid, /%% tisty: Duck \d+ \d+/);
});

test("a package from the palette holds a class, and moves with it", async (t) => {
  const page = await opened(t);
  const space = `${words.diagramClassNewNamespace}1`;

  await page.palette(words.diagramClassNamespace).click();
  const name = page.naming(`${words.diagramClassNew}1`);
  await name.fill("Pez");
  await name.press("Enter");
  const made = await page.reads((now) =>
    now.includes(`  namespace ${space} {\n    class Pez\n  }\n`),
  );
  assert.match(made, new RegExp(`%% tisty: ${space} -?\\d+ -?\\d+ 300 360`));

  const before = placeOf(made, "Pez");
  await page.lane(space).getByRole("button", { name: space, exact: true }).press("Enter");
  await page.frame
    .locator(".react-flow__node")
    .filter({ has: page.lane(space) })
    .press("ArrowRight");
  await page.reads((now) => placeOf(now, "Pez") > before);
});

test("the panel moves a class into a package, renames the package and takes it apart", async (t) => {
  const page = await opened(
    t,
    "classDiagram\n  namespace Zoo {\n    class Animal\n  }\n  class Duck\n",
  );
  await page.pick("Duck");

  await page.field(words.diagramClassNamespace).selectOption("Zoo");
  await page.reads("classDiagram\n  namespace Zoo {\n    class Animal\n    class Duck\n  }\n");

  await page.button("Zoo").click();
  await page.leave(words.diagramSchemaName, "Granja");
  await page.reads((now) => now.includes("  namespace Granja {"));
  await page.button(words.diagramClassUngroup).click();
  await page.reads((now) => !now.includes("namespace"));
});

test("a package written by hand gets its size the first time it moves", async (t) => {
  const page = await opened(t, "classDiagram\n  namespace Zoo {\n    class A\n  }\n  class B\n");

  await page.lane("Zoo").getByRole("button", { name: "Zoo", exact: true }).click();
  await page.frame
    .locator(".react-flow__node")
    .filter({ has: page.lane("Zoo") })
    .press("ArrowRight");

  await page.reads(/%% tisty: Zoo -?\d+ -?\d+ \d+ \d+/);
});

test("a class nudged with the arrow keys has where each class stands written", async (t) => {
  const page = await opened(t);
  await page.pick("Duck");

  await page.node("Duck").press("ArrowRight");

  const moved = await page.reads(/%% tisty: Duck -?\d+ -?\d+/);
  assert.match(moved, /%% tisty: Animal -?\d+ -?\d+/);
});

test("a class diagram the window cannot keep is left as Mermaid draws it", async (t) => {
  const page = await opened(t, "classDiagram\n  namespace Zoo {\n    class A\n    A --> B\n  }\n");
  await quiet();

  assert.equal(await page.frame.locator("[data-node]").count(), 0);
  assert.equal(await page.frame.getByText(words.diagramClassPick, { exact: true }).count(), 0);
});

test("the chosen member and relation stay chosen when lines are added above them by hand", async (t) => {
  const page = await opened(t);
  await page.pick("Animal");
  await page.button(words.diagramClassAddAttribute).click();
  const added = await page.reads(
    CLASSES.replace(
      "    +String name\n",
      `    +String name\n    ${words.diagramClassNewAttribute}\n`,
    ),
  );

  await page.text.fill(added.replace("    +String name\n", "    +int id\n    +String name\n"));
  await eventually(
    async () =>
      (await page.frame.locator("#class-member-2").count()) === 1 &&
      (await value(page.frame.locator("#class-member-2"))) === words.diagramClassNewAttribute,
    "the member moved away",
  );

  await page.frame.getByRole("button", { name: /hereda/ }).click();
  const title = page.frame.getByText(`${words.diagramClassLinkTitle} · Animal – Duck`, {
    exact: true,
  });
  await title.waitFor();
  const now = await value(page.text);
  await page.text.fill(now.replace("  class Duck\n", "  class Duck\n  class Pez\n"));
  await page.card("Pez").waitFor();
  assert.equal(await title.count(), 1);
});
