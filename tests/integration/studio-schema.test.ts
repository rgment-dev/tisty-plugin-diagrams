import assert from "node:assert/strict";
import { type TestContext, test } from "node:test";
import words from "../../src/words/studio/en.json" with { type: "json" };
import { argsOf, diagramWindow, eventually, quiet, resized } from "../diagrams.ts";

const RELATED = "  personas ||--o{ compartidos : publica\n";
const SCHEMA = `erDiagram\n${RELATED}  personas {\n    uuid id PK\n  }\n  compartidos {\n    text id PK\n    uuid persona_id\n  }\n`;
const ALONE = SCHEMA.replace(RELATED, "");

async function opened(t: TestContext, source = SCHEMA) {
  const page = await diagramWindow(t, { source });
  const { frame, text } = page;
  await frame.page().setViewportSize({ width: 1600, height: 1300 });
  await resized(frame, 1400, 1100);
  const card = (name: string) => frame.locator(`[data-table="${name}"]`);
  const node = (name: string) => frame.locator(".react-flow__node").filter({ has: card(name) });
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
  const title = (name: string) => card(name).getByRole("button").first();
  return {
    ...page,
    card,
    node,
    reads,
    field,
    title,
    column: (table: string, said: string) =>
      card(table).getByRole("button", { name: new RegExp(said) }),
    alsoPick: (name: string) => title(name).click({ modifiers: ["ControlOrMeta"] }),
    tool: (name: string) =>
      frame
        .getByRole("toolbar", { name: words.diagramFlowTools })
        .getByRole("button", { name, exact: true }),
    async leave(label: string, value: string) {
      await field(label).fill(value);
      await field(label).blur();
    },
    async pull(table: string, column: number, to: string | null) {
      const dot = await card(table).locator(`[data-handleid="column-${column}"]`).boundingBox();
      const pane = await frame.locator(".react-flow__pane").boundingBox();
      const under = to === null ? null : await title(to).boundingBox();
      assert.ok(dot && pane);
      const end = under
        ? { x: under.x + under.width / 2, y: under.y + under.height / 2 }
        : { x: pane.x + pane.width - 90, y: pane.y + pane.height - 90 };
      const { mouse } = frame.page();
      await mouse.move(dot.x + dot.width / 2, dot.y + dot.height / 2);
      await mouse.down();
      await mouse.move(end.x, end.y, { steps: 8 });
      await mouse.up();
    },
  };
}

test("each table is a card with its columns, and the panel asks for a choice", async (t) => {
  const page = await opened(t);

  await page.column("compartidos", "persona_id").waitFor();
  assert.equal(await page.frame.locator("[data-table]").count(), 2);
  await page.frame.getByText(words.diagramSchemaPick, { exact: true }).waitFor();
  assert.equal(page.holds(), null);
});

test("a table renamed from the panel is renamed in its relations too", async (t) => {
  const page = await opened(t);
  await page.title("personas").click();

  await page.leave(words.diagramSchemaName, "gente");

  await page.reads(SCHEMA.replace(/personas/g, "gente"));
});

test("a table renamed in place is renamed in its relations too", async (t) => {
  const page = await opened(t);

  await page.title("personas").dblclick();
  const name = page.card("personas").getByRole("textbox");
  await name.fill("gente");
  await name.press("Enter");

  await page.reads(SCHEMA.replace(/personas/g, "gente"));
});

test("a pressed table comes with an id in a free cell, named at once", async (t) => {
  const page = await opened(t);
  const name = words.diagramSchemaNewTable;

  await page.frame
    .getByRole("complementary", { name: words.diagramFlowPalette, exact: true })
    .getByRole("button", { name: words.diagramSchemaTable, exact: true })
    .click();
  await page.reads(
    new RegExp(`  ${name} \\{\\n    int id PK\\n  \\}\\n  %% tisty: ${name} required id\\n$`),
  );

  const field = page.card(name).getByRole("textbox");
  await field.fill("pagos");
  await field.press("Enter");
  const named = await page.reads((now) => now.includes("  pagos {\n"));
  assert.ok(!named.includes("%% tisty: personas"));
});

test("a column is given a type, a key and that it is required", async (t) => {
  const page = await opened(t);
  await page.column("compartidos", "persona_id").click();

  await page.button("varchar(255)").click();
  await page.field("UK").click();
  await page.field(words.diagramSchemaRequired).click();

  await page.reads(
    `${SCHEMA.replace("uuid persona_id", "varchar(255) persona_id UK")}  %% tisty: compartidos required persona_id\n`,
  );
});

test("a table moved writes only where it sits, and that is undone", async (t) => {
  const page = await opened(t);
  await page.title("personas").click();

  await page.node("personas").press("ArrowRight");
  const moved = await page.reads(/^erDiagram[\s\S]*\n {2}%% tisty: personas \d+ \d+\n$/);
  assert.ok(!moved.includes("%% tisty: compartidos"));

  await page.tool(words.diagramFlowUndo).click();
  await page.reads(SCHEMA);
});

test("a column's dot dragged onto another table relates them", async (t) => {
  const page = await opened(t, ALONE);

  await page.pull("compartidos", 1, "personas");

  await page.reads(
    "erDiagram\n  personas {\n    uuid id PK\n  }\n  compartidos {\n    text id PK\n    uuid persona_id FK\n  }\n  personas ||--o{ compartidos : persona_id\n",
  );
  await page.frame.getByText(words.diagramSchemaRelation, { exact: true }).waitFor();
});

test("a column's dot let go on nothing makes a related table", async (t) => {
  const page = await opened(t, ALONE);
  const name = words.diagramSchemaNewTable;

  await page.pull("compartidos", 1, null);

  const made = await page.reads((now) =>
    now.includes(`  ${name} ||--o{ compartidos : persona_id\n`),
  );
  assert.ok(made.includes("    uuid persona_id FK\n"));
  await page.card(name).getByRole("textbox").waitFor();
});

test("several tables are chosen, lined up, put back in the grid and deleted", async (t) => {
  const page = await opened(
    t,
    `${SCHEMA}  %% tisty: personas 40 40\n  %% tisty: compartidos 400 200\n`,
  );
  const align = page.tool(words.diagramFlowAlignLeft);
  await page.title("personas").click();
  assert.equal(await align.isDisabled(), true);
  await page.alsoPick("compartidos");

  await align.click();
  await page.reads((now) => now.includes("%% tisty: compartidos 40 200"));

  await page.tool(words.diagramFlowRelaid).click();
  await page.reads(SCHEMA);

  await page.tool(words.diagramFlowUndo).click();
  await page.tool(words.diagramFlowUndo).click();
  await page.reads((now) => now.includes("%% tisty: compartidos 400 200"));
  await page.title("personas").click();
  await page.alsoPick("compartidos");
  await page.title("personas").press("Delete");
  await page.reads("erDiagram\n");
});

test("the panel changes a relation's ends", async (t) => {
  const page = await opened(t);
  await page.frame.getByRole("button", { name: /publica/ }).click();

  await page.frame
    .getByRole("combobox", { name: words.diagramSchemaSide.replace("{{name}}", "compartidos") })
    .selectOption("one-many");

  await page.reads(SCHEMA.replace("||--o{", "||--|{"));
});

test("Delete takes out the chosen column", async (t) => {
  const page = await opened(t);
  const column = page.column("compartidos", "persona_id");
  await column.click();

  await column.press("Delete");

  await page.reads(SCHEMA.replace("    uuid persona_id\n", ""));
});

test("the schema is copied as SQL and as DBML", async (t) => {
  const page = await opened(t);
  const copied = () => argsOf<{ text: string }>(page.mine, "ui.copy").map((one) => one.text);

  await page.button(words.diagramSchemaCopySql).click();
  await eventually(() => copied().length === 1, "SQL was not copied");
  await page.button(words.diagramSchemaCopyDbml).click();

  await page.frame
    .getByText(words.diagramSchemaCopied.replace("{{name}}", "DBML"), { exact: true })
    .waitFor();
  assert.ok(copied()[0].includes("CREATE TABLE personas ("));
  assert.ok(copied()[1].includes("Table compartidos {"));
  assert.equal(page.holds(), null);
});

test("the panel grows and prunes a table: a column, its words and note, then the table", async (t) => {
  const page = await opened(t);
  await page.title("personas").click();

  await page.button(words.diagramSchemaAddColumn).click();
  await page.leave(words.diagramSchemaName, "correo electrónico");
  await page.leave(words.diagramSchemaType, "text");
  await page.leave(words.diagramSchemaNote, "para avisos");
  await page.field("PK").click();
  await page.reads(
    SCHEMA.replace(
      "    uuid id PK\n",
      '    uuid id PK\n    text correo_electrónico PK "para avisos"\n',
    ),
  );

  await page.field("PK").click();
  await page.button(words.diagramSchemaRemoveColumn).click();
  await page.reads(SCHEMA);

  await page.button(words.diagramSchemaRemoveTable).click();
  await page.reads("erDiagram\n  compartidos {\n    text id PK\n    uuid persona_id\n  }\n");
  await page.frame.getByText(words.diagramSchemaPick, { exact: true }).waitFor();
});

test("the panel names a relation, makes it dashed and removes it", async (t) => {
  const page = await opened(t);
  await page.frame.getByRole("button", { name: /publica/ }).click();

  await page.leave(words.diagramSchemaLabel, "lo publica");
  await page.field(words.diagramSchemaIdentifying).click();
  await page.reads(
    SCHEMA.replace("||--o{ compartidos : publica", '||..o{ compartidos : "lo publica"'),
  );

  await page.button(words.diagramSchemaRemoveRelation).click();
  await page.reads(ALONE);
});

test("a schema the window cannot keep is left as Mermaid draws it", async (t) => {
  const page = await opened(t, "erDiagram\n  A {\n    int id\n  }\n  A {\n    int otra\n  }\n");
  await quiet();

  assert.equal(await page.frame.locator("[data-table]").count(), 0);
  assert.equal(await page.frame.getByText(words.diagramSchemaPick, { exact: true }).count(), 0);
});

test("the same column stays chosen when a line is added above it by hand", async (t) => {
  const page = await opened(t);
  await page.column("compartidos", "persona_id").click();

  await page.text.fill(SCHEMA.replace("    text id PK\n", "    text id PK\n    date nueva\n"));

  await page.column("compartidos", "nueva").waitFor();
  assert.equal(await page.field(words.diagramSchemaName).inputValue(), "persona_id");
  await page.column("compartidos", "persona_id").press("Delete");
  const left = await page.reads((now) => !now.includes("persona_id"));
  assert.ok(left.includes("    date nueva\n  }"));
});

test("the second of two identical relations stays chosen when the text is edited by hand", async (t) => {
  const twice = "erDiagram\n  a ||--o{ b : tiene\n  a ||--o{ b : tiene\n";
  const page = await opened(t, twice);
  const chosen = () =>
    page.frame
      .locator(".react-flow__edge")
      .evaluateAll((edges) => edges.map((one) => one.classList.contains("selected")));
  await page.frame.getByRole("button", { name: /tiene/ }).nth(1).click();

  const edited = twice.replace("erDiagram\n", "erDiagram\n  direction LR\n");
  await page.text.fill(edited);

  await page.says(edited);
  await quiet();
  assert.deepEqual(await chosen(), [false, true]);
});
