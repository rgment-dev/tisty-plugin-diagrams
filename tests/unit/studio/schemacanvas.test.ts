import assert from "node:assert/strict";
import { describe, test } from "node:test";
import type { Schema } from "../../../src/ui/studio/schema.ts";
import type { Picked } from "../../../src/ui/studio/scheming.ts";
import "./load.ts";

const { readSchema, writeSchema } = await import("../../../src/ui/studio/schema.ts");
const { schemaJointsOf, schemaLaid, schemaScene } = await import(
  "../../../src/ui/studio/schemalayout.ts"
);
const { schemaRelaid, tableAddedAt, tablesPlaced } = await import(
  "../../../src/ui/studio/schemaplaces.ts"
);
const { schemaPickedRemoved } = await import("../../../src/ui/studio/scheming.ts");
const { columnHandle, columnOfHandle, tableHandles } = await import(
  "../../../src/ui/studio/SchemaNodes.tsx"
);
const { chosenTables } = await import("../../../src/ui/studio/useSchemaCanvas.ts");

const SCHEMA =
  "erDiagram\n  a ||--o{ b : tiene\n  b }|..o| c : usa\n  a {\n    int id PK\n  }\n  b {\n    int id PK\n    int a_id FK\n  }\n  c {\n    int id\n  }\n";

const read = (source = SCHEMA): Schema => {
  const schema = readSchema(source);
  assert.ok(schema, "not a schema");
  return schema;
};

describe("a schema on the canvas", () => {
  test("puts tables where they are let go, rounded, writing only theirs", () => {
    const cases: [readonly { name: string; x: number; y: number }[], string][] = [
      [[{ name: "a", x: 10.4, y: 20.6 }], "%% tisty: a 10 21"],
      [[{ name: "b", x: -400, y: 5 }], "%% tisty: b -400 5"],
      [
        [
          { name: "a", x: 1, y: 2 },
          { name: "c", x: 300, y: 400 },
        ],
        "%% tisty: c 300 400",
      ],
    ];
    for (const [moves, line] of cases) {
      const written = writeSchema(tablesPlaced(read(), moves, null).schema);
      assert.ok(written.includes(line), line);
      assert.equal(written.match(/%% tisty: \w+ -?\d+/g)?.length, moves.length, line);
    }
  });

  test("keeps where it was a table the grid would shove aside", () => {
    const [, b, c] = [...schemaLaid(read()).values()];

    const made = tablesPlaced(read(), [{ name: "a", x: b.x, y: b.y }], null);

    const written = writeSchema(made.schema);
    assert.ok(written.includes(`%% tisty: b ${b.x} ${b.y}`));
    assert.ok(written.includes(`%% tisty: c ${c.x} ${c.y}`));
    assert.deepEqual(
      [...schemaLaid(made.schema).values()].map((one) => [one.x, one.y]),
      [
        [b.x, b.y],
        [b.x, b.y],
        [c.x, c.y],
      ],
    );
  });

  test("frames the picture with room on every side, wherever the tables were left", () => {
    const placed = tablesPlaced(read(), [{ name: "a", x: -200, y: -90 }], null).schema;

    const { at, size } = schemaScene(placed).laid;

    assert.equal(Math.min(...[...at.values()].map((one) => one.x)), 40);
    assert.equal(Math.min(...[...at.values()].map((one) => one.y)), 40);
    assert.equal(size.wide, Math.max(...[...at.values()].map((one) => one.x + one.wide)) + 40);
  });

  test("lays tables back in the grid, keeping what is required", () => {
    const placed = read(`${SCHEMA}  %% tisty: a 400 400 required id\n  %% tisty: b 10 10\n`);

    const made = schemaRelaid(placed, { kind: "table", name: "a" });

    assert.equal(writeSchema(made.schema), `${SCHEMA}  %% tisty: a required id\n`);
    assert.deepEqual(made.picked, { kind: "table", name: "a" });
  });

  test("adds a table centred where it is put", () => {
    const made = tableAddedAt(read(), "pagos", { x: 400, y: 300 });
    const rect = schemaLaid(made.schema).get("pagos");

    assert.deepEqual(made.picked, { kind: "table", name: "pagos" });
    assert.ok(rect);
    assert.equal(rect.x + rect.wide / 2, 400);
    assert.ok(Math.abs(rect.y + rect.tall / 2 - 300) <= 1);
  });

  test("takes out what is chosen, or nothing when nothing is", () => {
    const cases: [Picked, string | null][] = [
      [null, null],
      [{ kind: "table", name: "c" }, "erDiagram\n  a ||--o{ b : tiene\n"],
      [{ kind: "tables", names: ["a", "c"] }, "erDiagram\n  b {\n"],
      [{ kind: "column", table: "b", index: 1 }, "    int id PK\n  }\n  c {"],
      [{ kind: "relation", index: 0 }, "erDiagram\n  b }|..o| c : usa\n"],
    ];
    for (const [picked, starts] of cases) {
      const made = schemaPickedRemoved(read(), picked);
      if (starts === null) assert.equal(made, null);
      else assert.ok(writeSchema(made?.schema ?? read()).includes(starts), JSON.stringify(picked));
    }
  });

  test("draws each relation solid when identifying, with how many on each end", () => {
    assert.deepEqual(
      schemaJointsOf(read()).map((one) => [
        one.from,
        one.to,
        one.dashed,
        one.startLabel,
        one.endLabel,
      ]),
      [
        ["a", "b", false, "1", "0..N"],
        ["b", "c", true, "1..N", "0..1"],
      ],
    );
    assert.equal(schemaScene(read()).laid.at.size, 3);
  });

  test("tells a column's dot from a side's", () => {
    const cases: [string | null | undefined, number | null][] = [
      [columnHandle(3), 3],
      ["right", null],
      [null, null],
      [undefined, null],
    ];
    for (const [handle, column] of cases)
      assert.equal(columnOfHandle(handle), column, String(handle));
    assert.deepEqual(
      tableHandles(200, 100, 2).map((one) => one.id),
      ["top", "right", "bottom", "left", "column-0", "column-1"],
    );
  });

  test("names the tables chosen, one or several", () => {
    const cases: [Picked, readonly string[]][] = [
      [null, []],
      [{ kind: "table", name: "a" }, ["a"]],
      [{ kind: "tables", names: ["a", "b"] }, ["a", "b"]],
      [{ kind: "relation", index: 0 }, []],
    ];
    for (const [picked, names] of cases) assert.deepEqual(chosenTables(picked), names);
  });
});
