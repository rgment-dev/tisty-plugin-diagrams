import assert from "node:assert/strict";
import { before, describe, test } from "node:test";
import type { Schema } from "../../../src/ui/studio/schema.ts";
import type { Altered } from "../../../src/ui/studio/scheming.ts";
import { mermaid } from "./load.ts";

const { readSchema, writeSchema } = await import("../../../src/ui/studio/schema.ts");
const { PALETTES } = await import("../../../src/ui/studio/picture.ts");
const { pictureOf } = await import("../../../src/ui/studio/pictures.ts");
const { boxesOf } = await import("../../../src/ui/studio/schemalayout.ts");
const { toDbml, toSql } = await import("../../../src/ui/studio/schemaout.ts");
const {
  columnAdded,
  columnChanged,
  columnRemoved,
  related,
  relationChanged,
  relationRemoved,
  relationsOf,
  tableAdded,
  tableMoved,
  tableRemoved,
  tableRenamed,
  tableTitled,
} = await import("../../../src/ui/studio/scheming.ts");

// `⏎` is a line break, so a whole schema fits on its line.
const unfolded = (said: string) => said.trim().replace(/⏎/g, "\n");
const lines = (table: string) => table.split("\n").filter((line) => line.trim());

// Schemas as people write them, one per line: each must come back byte for byte.
const WRITTEN = `
erDiagram⏎  personas ||--o{ compartidos : publica⏎  compartidos ||--|{ versiones : guarda⏎  personas {⏎    uuid id PK⏎    text huella UK⏎    text alias⏎  }⏎  compartidos {⏎    text id PK⏎    uuid persona_id FK "quién lo publicó"⏎    date caduca⏎  }⏎  %% tisty: personas 60 60 required huella⏎  %% tisty: compartidos 410 180
---⏎title: Pagos⏎---⏎erDiagram⏎    direction LR⏎    %% una nota⏎    CLIENTE }|..|{ DIRECCION : "vive en"⏎    CLIENTE {⏎        varchar(255) nombre⏎        decimal(10,2) saldo "en pesos"⏎        %% columna vieja⏎    }⏎    style CLIENTE fill:#f9f⏎
erDiagram⏎  A ||--o| B : tiene⏎  B only one to zero or more C : usa⏎
erDiagram
erDiagram⏎  A {⏎    int id PK⏎    text nombre⏎  }⏎  %% tisty: A required nombre
erDiagram⏎  A["El cliente"] {⏎    int id PK⏎  }⏎    B[Pedido]  {⏎    int id⏎  }⏎  A one or more optionally to 0+ B : hace⏎  B MANY(1) TO Only One A : "es de"
`;

// Schemas the window cannot keep without changing them, one per line.
const REFUSED = `
erDiagram⏎  A {⏎    int id⏎  }⏎  A {⏎    int otra⏎  }
erDiagram⏎  A {⏎    int id
graph TD⏎  a --> b
`;

// Schemas its own drawing would leave a table, a column or a relation out of, one per line.
const NOT_WHOLE = `
erDiagram⏎  "Mi tabla" {⏎    int id⏎  }
erDiagram⏎  A⏎  B {⏎    int id⏎  }
`;

const valid = async (source: string) =>
  Boolean(await mermaid.parse(source, { suppressErrors: true }));

before(() => {
  mermaid.initialize({ startOnLoad: false });
});

describe("drawing a schema", () => {
  test("is left to Mermaid when its own drawing would miss something it says", async () => {
    for (const case_ of lines(NOT_WHOLE)) {
      assert.equal(await valid(unfolded(case_)), true, case_);
      assert.equal(pictureOf(unfolded(case_)), null, case_);
    }
  });

  test("is left to Mermaid when a line of a table is not read as a column", () => {
    const source = unfolded('erDiagram⏎  A {⏎    int id PK "clave" sobra⏎  }');
    assert.equal(pictureOf(source), null);
  });

  test("stays its own with notes, styles, a direction and a title for screen readers", () => {
    const more = unfolded(
      "erDiagram⏎  accTitle: Ventas⏎  accDescr: Lo que se vende⏎  A ||--o| B : tiene⏎  classDef fuerte fill:#f9f⏎  class A fuerte",
    );
    for (const source of [unfolded(lines(WRITTEN)[0]), unfolded(lines(WRITTEN)[1]), more])
      assert.notEqual(pictureOf(source), null, source);
  });
});

describe("reading and writing a schema", () => {
  test("gives back every schema as it was written", () => {
    for (const case_ of lines(WRITTEN)) {
      const source = unfolded(case_);
      const schema = readSchema(source);
      assert.notEqual(schema, null, case_);
      assert.equal(writeSchema(schema as Schema), source, case_);
    }
  });

  test("refuses what it cannot keep, so the window leaves it as text", () => {
    for (const case_ of lines(REFUSED)) assert.equal(readSchema(unfolded(case_)), null, case_);
  });

  test("reads tables, columns, keys, notes, places and what is required", () => {
    const schema = readSchema(unfolded(lines(WRITTEN)[0])) as Schema;
    const [personas, compartidos] = schema.tables;

    assert.deepEqual(
      schema.tables.map((one) => one.name),
      ["personas", "compartidos", "versiones"],
    );
    assert.deepEqual(personas.at, { x: 60, y: 60 });
    assert.deepEqual(
      personas.columns.map((one) => [one.type, one.name, one.keys, one.required]),
      [
        ["uuid", "id", ["PK"], false],
        ["text", "huella", ["UK"], true],
        ["text", "alias", [], false],
      ],
    );
    assert.partialDeepStrictEqual(compartidos.columns[1], {
      keys: ["FK"],
      comment: "quién lo publicó",
    });
    assert.deepEqual(
      relationsOf(schema).map((one) => [one.from, one.fromEnd, one.toEnd, one.to, one.label]),
      [
        ["personas", "one", "zero-many", "compartidos", "publica"],
        ["compartidos", "one", "one-many", "versiones", "guarda"],
      ],
    );
  });

  test("reads a relation written in words as one it draws", () => {
    const schema = readSchema(unfolded(lines(WRITTEN)[2])) as Schema;
    assert.deepEqual(
      relationsOf(schema).map((one) => [one.from, one.fromEnd, one.toEnd, one.to, one.label]),
      [
        ["A", "one", "zero-one", "B", "tiene"],
        ["B", "one", "zero-many", "C", "usa"],
      ],
    );
    assert.equal(
      schema.pieces.some((one) => one.kind === "raw" && one.line.includes("only one")),
      false,
    );
  });

  test("reads every ending Mermaid writes in words, in any case, solid or dashed", async () => {
    for (const [said, end] of ENDINGS) {
      for (const words of [said, said.toUpperCase()]) {
        for (const [link, identifying] of [
          ["to", true],
          ["optionally to", false],
        ] as const) {
          const source = `erDiagram\n  A ${words} ${link} ${words} B : has`;

          assert.equal(await valid(source), true, source);
          assert.partialDeepStrictEqual(
            relationsOf(readSchema(source) as Schema),
            [{ from: "A", to: "B", fromEnd: end, toEnd: end, identifying, label: "has" }],
            source,
          );
          assert.notEqual(pictureOf(source), null, source);
        }
      }
    }
  });

  test("reads an alias, quoted or bare, and draws it in place of the name", () => {
    for (const written of ['["El cliente"]', "[Cliente]", ' [ "El cliente" ]']) {
      const source = `erDiagram\n  A${written} {\n    int id PK\n  }`;
      const alias = written.replace(/[["\]]/g, "").trim();
      const drawn = pictureOf(source)?.drawn(PALETTES.light) ?? "";

      assert.partialDeepStrictEqual((readSchema(source) as Schema).tables, [{ name: "A", alias }]);
      assert.ok(drawn.includes(`>${alias}</text>`), source);
      assert.equal(drawn.includes(">A</text>"), false, source);
    }
  });

  test("writes SQL and DBML by a table's name, not its alias", () => {
    const schema = readSchema('erDiagram\n  A["El cliente"] {\n    int id PK\n  }') as Schema;

    assert.ok(toSql(schema).includes("CREATE TABLE A ("));
    assert.ok(toDbml(schema).includes("Table A {"));
    assert.equal(`${toSql(schema)}${toDbml(schema)}`.includes("cliente"), false);
  });
});

const ENDINGS = [
  ["one or zero", "zero-one"],
  ["zero or one", "zero-one"],
  ["one or more", "one-many"],
  ["one or many", "one-many"],
  ["many(1)", "one-many"],
  ["1+", "one-many"],
  ["zero or more", "zero-many"],
  ["zero or many", "zero-many"],
  ["many(0)", "zero-many"],
  ["0+", "zero-many"],
  ["many", "zero-many"],
  ["only one", "one"],
  ["one", "one"],
  ["1", "one"],
] as const;

const BASE = unfolded(
  "erDiagram⏎  personas ||--o{ compartidos : publica⏎  personas {⏎    uuid id PK⏎    text alias⏎  }⏎  compartidos {⏎    text id PK⏎    uuid persona_id⏎  }",
);

// One per row: what is done → the text it leaves.
const DONE: [string, (schema: Schema) => Altered | null, string][] = [
  [
    "a new table comes with an id and takes the next free place of the grid",
    (schema) => tableAdded(schema, "versiones"),
    "erDiagram⏎  personas ||--o{ compartidos : publica⏎  personas {⏎    uuid id PK⏎    text alias⏎  }⏎  compartidos {⏎    text id PK⏎    uuid persona_id⏎  }⏎  versiones {⏎    int id PK⏎  }⏎  %% tisty: versiones required id",
  ],
  [
    "renaming a table renames it in its relations",
    (schema) => tableRenamed(schema, "personas", "gente"),
    "erDiagram⏎  gente ||--o{ compartidos : publica⏎  gente {⏎    uuid id PK⏎    text alias⏎  }⏎  compartidos {⏎    text id PK⏎    uuid persona_id⏎  }",
  ],
  [
    "removing a table takes its relations",
    (schema) => tableRemoved(schema, "personas"),
    "erDiagram⏎  compartidos {⏎    text id PK⏎    uuid persona_id⏎  }",
  ],
  [
    "moving a table writes only its place",
    (schema) => tableMoved(schema, "compartidos", { x: 410.4, y: 180 }),
    `${BASE.replace(/⏎/g, "\n")}\n  %% tisty: compartidos 410 180`,
  ],
  [
    "a new column goes last in its table",
    (schema) => columnAdded(schema, "personas"),
    "erDiagram⏎  personas ||--o{ compartidos : publica⏎  personas {⏎    uuid id PK⏎    text alias⏎    string column⏎  }⏎  compartidos {⏎    text id PK⏎    uuid persona_id⏎  }",
  ],
  [
    "a column's type, keys and note are written in its line",
    (schema) =>
      columnChanged(schema, "personas", 1, {
        type: "varchar(80)",
        keys: ["UK"],
        comment: "visible",
      }),
    'erDiagram⏎  personas ||--o{ compartidos : publica⏎  personas {⏎    uuid id PK⏎    varchar(80) alias UK "visible"⏎  }⏎  compartidos {⏎    text id PK⏎    uuid persona_id⏎  }',
  ],
  [
    "being required changes only the place line",
    (schema) => columnChanged(schema, "personas", 1, { required: true }),
    `${BASE}\n  %% tisty: personas required alias`,
  ],
  [
    "removing a column leaves the rest as written",
    (schema) => columnRemoved(schema, "personas", 1),
    "erDiagram⏎  personas ||--o{ compartidos : publica⏎  personas {⏎    uuid id PK⏎  }⏎  compartidos {⏎    text id PK⏎    uuid persona_id⏎  }",
  ],
  [
    "a column dragged onto a table becomes a foreign key and a relation",
    (schema) => related(schema, { table: "compartidos", index: 1 }, "personas"),
    "erDiagram⏎  personas ||--o{ compartidos : publica⏎  personas {⏎    uuid id PK⏎    text alias⏎  }⏎  compartidos {⏎    text id PK⏎    uuid persona_id FK⏎  }⏎  personas ||--o{ compartidos : persona_id",
  ],
  [
    "a relation's ends, kind and words are written in its line",
    (schema) =>
      relationChanged(schema, 0, {
        fromEnd: "zero-one",
        toEnd: "one-many",
        identifying: false,
        label: "lo publica",
      }),
    'erDiagram⏎  personas |o..|{ compartidos : "lo publica"⏎  personas {⏎    uuid id PK⏎    text alias⏎  }⏎  compartidos {⏎    text id PK⏎    uuid persona_id⏎  }',
  ],
  [
    "removing a relation leaves the tables",
    (schema) => relationRemoved(schema, 0),
    "erDiagram⏎  personas {⏎    uuid id PK⏎    text alias⏎  }⏎  compartidos {⏎    text id PK⏎    uuid persona_id⏎  }",
  ],
];

describe("changing a schema", () => {
  test("does each change, keeps the rest as written and leaves valid Mermaid", async () => {
    for (const [said, change, after] of DONE) {
      const made = change(readSchema(BASE) as Schema) as Altered;
      const written = writeSchema(made.schema);
      assert.equal(written, unfolded(after), said);
      assert.equal(await valid(written), true, said);
      assert.equal(writeSchema(readSchema(written) as Schema), written, said);
    }
  });

  test("refuses names already taken, empty ones and relations to nowhere", () => {
    const schema = readSchema(BASE) as Schema;
    assert.equal(tableRenamed(schema, "personas", "compartidos").schema, schema);
    assert.equal(tableRenamed(schema, "personas", "  ").schema, schema);
    assert.equal(related(schema, { table: "compartidos", index: 1 }, "nadie"), null);
    assert.equal(related(schema, { table: "compartidos", index: 1 }, "compartidos"), null);
    assert.deepEqual(tableAdded(schema, "personas").picked, {
      kind: "table",
      name: "personas_2",
    });
  });
});

const NAMED = unfolded(
  'erDiagram⏎  A["El cliente"] {⏎    int id PK⏎  }⏎  A one to many B : has',
);

// One per row: the schema, what is done → the text it leaves.
const WORDED_DONE: [string, string, (schema: Schema) => Altered, string][] = [
  [
    "a new title of an aliased table changes its alias, not its name",
    NAMED,
    (schema) => tableTitled(schema, "A", 'El "nuevo"'),
    "erDiagram⏎  A[\"El 'nuevo'\"] {⏎    int id PK⏎  }⏎  A one to many B : has",
  ],
  [
    "an empty title leaves the alias",
    NAMED,
    (schema) => tableTitled(schema, "A", "  "),
    NAMED,
  ],
  [
    "a title of a table with no alias renames it",
    NAMED,
    (schema) => tableTitled(schema, "B", "C"),
    'erDiagram⏎  A["El cliente"] {⏎    int id PK⏎  }⏎  A one to many C : has',
  ],
  [
    "renaming an aliased table keeps its alias and the words of its relation",
    NAMED,
    (schema) => tableRenamed(schema, "A", "Z"),
    'erDiagram⏎  Z["El cliente"] {⏎    int id PK⏎  }⏎  Z one to many B : has',
  ],
  [
    "a new column in an aliased table keeps its alias",
    NAMED,
    (schema) => columnAdded(schema, "A"),
    'erDiagram⏎  A["El cliente"] {⏎    int id PK⏎    string column⏎  }⏎  A one to many B : has',
  ],
  [
    "renaming a table called like an ending changes its name, not the words",
    "erDiagram⏎  one one to one B : one_of",
    (schema) => tableRenamed(schema, "one", "two"),
    "erDiagram⏎  two one to one B : one_of",
  ],
  [
    "renaming the second table of a relation in words leaves its label",
    "erDiagram⏎  A one or many optionally to many(0) zero : zero",
    (schema) => tableRenamed(schema, "zero", "z"),
    "erDiagram⏎  A one or many optionally to many(0) z : zero",
  ],
  [
    "renaming a table that points at itself in words renames both ends",
    "erDiagram⏎    many many to many many : has",
    (schema) => tableRenamed(schema, "many", "node"),
    "erDiagram⏎    node many to many node : has",
  ],
  [
    "a label that is also an ending is written in quotes",
    NAMED,
    (schema) => relationChanged(schema, 0, { label: "one" }),
    'erDiagram⏎  A["El cliente"] {⏎    int id PK⏎  }⏎  A ||--o{ B : "one"',
  ],
  [
    "a changed relation in words is written with signs",
    NAMED,
    (schema) => relationChanged(schema, 0, { toEnd: "one-many", identifying: false }),
    'erDiagram⏎  A["El cliente"] {⏎    int id PK⏎  }⏎  A ||..|{ B : has',
  ],
];

describe("changing a schema with aliases and words", () => {
  test("does each change and leaves valid Mermaid that reads back the same", async () => {
    for (const [said, source, change, after] of WORDED_DONE) {
      const made = change(readSchema(unfolded(source)) as Schema);
      const written = writeSchema(made.schema);
      assert.equal(written, unfolded(after), said);
      assert.equal(await valid(written), true, said);
      assert.equal(writeSchema(readSchema(written) as Schema), written, said);
      assert.deepEqual(
        relationsOf(readSchema(written) as Schema).map(({ line: _line, ...one }) => one),
        relationsOf(made.schema).map(({ line: _line, ...one }) => one),
        said,
      );
    }
  });
});

const SHOP = unfolded(
  'erDiagram⏎  clientes ||--o{ pedidos : cliente_id⏎  clientes {⏎    int id PK⏎    string correo UK "para avisos"⏎  }⏎  pedidos {⏎    int id PK⏎    int cliente_id FK⏎    datetime hecho⏎  }⏎  %% tisty: pedidos 300 0 required hecho',
);

describe("leaving a schema as SQL or DBML", () => {
  test("writes CREATE TABLE with keys, references, what is required and the notes", () => {
    assert.equal(
      toSql(readSchema(SHOP) as Schema),
      [
        "-- clientes.correo: para avisos",
        "CREATE TABLE clientes (",
        "  id INTEGER NOT NULL,",
        "  correo TEXT UNIQUE,",
        "  PRIMARY KEY (id)",
        ");",
        "",
        "CREATE TABLE pedidos (",
        "  id INTEGER NOT NULL,",
        "  cliente_id INTEGER,",
        "  hecho TIMESTAMP NOT NULL,",
        "  PRIMARY KEY (id),",
        "  FOREIGN KEY (cliente_id) REFERENCES clientes(id)",
        ");",
        "",
      ].join("\n"),
    );
  });

  test("writes DBML tables and a Ref for each foreign key", () => {
    assert.equal(
      toDbml(readSchema(SHOP) as Schema),
      [
        "Table clientes {",
        "  id int [pk]",
        "  correo string [unique, note: 'para avisos']",
        "}",
        "",
        "Table pedidos {",
        "  id int [pk]",
        "  cliente_id int",
        "  hecho datetime [not null]",
        "}",
        "",
        "Ref: pedidos.cliente_id > clientes.id",
        "",
      ].join("\n"),
    );
  });
});

describe("what the review of the schema found", () => {
  test("reads keys in any case, as Mermaid does, and gives the schema back as written", () => {
    const source = "erDiagram\n  A {\n    int id pk\n    int b_id Fk\n  }";
    const schema = readSchema(source) as Schema;

    assert.deepEqual(
      schema.tables[0].columns.map((one) => one.keys),
      [["PK"], ["FK"]],
    );
    assert.equal(writeSchema(schema), source);
  });

  test("keeps a place line written inside a block as a comment, never as a second place", () => {
    const source = "erDiagram\n  A {\n    int id PK\n    %% tisty: A 10 10\n  }";
    const schema = readSchema(source) as Schema;
    const written = writeSchema(columnAdded(schema, "A").schema);

    assert.equal(schema.tables[0].at, undefined);
    assert.equal(written.match(/%% tisty: A/g)?.length, 1);
  });

  test("renames a table in the lines it keeps as written, but not in comments", () => {
    const source =
      "erDiagram\n  personas {\n    int id PK\n  }\n  style personas fill:#f9f\n  personas only one to zero or more pedidos : hace\n  %% personas vieja\n  personas_viejas ||--o{ pedidos : x";
    const written = writeSchema(
      tableRenamed(readSchema(source) as Schema, "personas", "gente").schema,
    );

    assert.equal(
      written,
      "erDiagram\n  gente {\n    int id PK\n  }\n  style gente fill:#f9f\n  gente only one to zero or more pedidos : hace\n  %% personas vieja\n  personas_viejas ||--o{ pedidos : x",
    );
  });

  test("finds the relation a column already made instead of drawing it twice", () => {
    const first = related(
      readSchema(BASE) as Schema,
      { table: "compartidos", index: 1 },
      "personas",
    ) as Altered;
    const again = related(first.schema, { table: "compartidos", index: 1 }, "personas") as Altered;

    assert.equal(again.schema, first.schema);
    assert.deepEqual(again.picked, first.picked);
  });

  test("renames the relation drawn from a column along with the column", () => {
    const linked = related(
      readSchema(BASE) as Schema,
      { table: "compartidos", index: 1 },
      "personas",
    ) as Altered;
    const written = writeSchema(
      columnChanged(linked.schema, "compartidos", 1, { name: "autor_id" }).schema,
    );

    assert.ok(written.includes("  personas ||--o{ compartidos : autor_id"));
    assert.ok(written.includes("  personas ||--o{ compartidos : publica"));
  });

  test("quotes in SQL the names SQL keeps or cannot read, and points a table at itself", () => {
    const schema = readSchema(
      "erDiagram\n  categorias ||--o{ categorias : padre_id\n  categorias {\n    int id PK\n    int padre_id FK\n  }\n  user {\n    int order PK\n    text correo_electrónico\n  }",
    ) as Schema;
    const sql = toSql(schema);

    assert.ok(sql.includes("FOREIGN KEY (padre_id) REFERENCES categorias(id)"));
    assert.ok(sql.includes('CREATE TABLE "user" ('));
    assert.ok(sql.includes('  "order" INTEGER NOT NULL,'));
    assert.ok(sql.includes('  "correo_electrónico" TEXT'));
    assert.ok(sql.includes('  PRIMARY KEY ("order")'));
    assert.ok(toDbml(schema).includes("Ref: categorias.padre_id > categorias.id"));
  });
});

describe("laying out a schema", () => {
  test("never moves the other tables when one is placed by hand or added", () => {
    const schema = readSchema(
      "erDiagram\n  a {\n    int id\n  }\n  b {\n    int id\n  }\n  c {\n    int id\n  }\n  d {\n    int id\n  }",
    ) as Schema;
    const before = boxesOf(schema).map((one) => [one.x, one.y]);
    const placed = boxesOf(tableMoved(schema, "b", { x: 900, y: 500 }).schema).map((one) => [
      one.x,
      one.y,
    ]);
    const grown = boxesOf(tableAdded(schema, "e").schema).map((one) => [one.x, one.y]);

    assert.deepEqual(placed, [before[0], [900, 500], before[2], before[3]]);
    assert.deepEqual(grown.slice(0, 4), before);
  });
});

describe("what the second review of the schema found", () => {
  test("never draws a table over one placed by hand: it takes the next free cell", () => {
    const schema = readSchema(
      "erDiagram\n  a {\n    int id\n  }\n  b {\n    int id\n  }\n  %% tisty: b 40 40",
    ) as Schema;
    const [a, b] = boxesOf(schema);

    assert.partialDeepStrictEqual(b, { x: 40, y: 40 });
    assert.equal(
      a.x + a.wide <= b.x || b.x + b.wide <= a.x || a.y + a.tall <= b.y || b.y + b.tall <= a.y,
      true,
    );
  });

  test("leaves titles, descriptions and quoted words alone when a table is renamed", () => {
    const source =
      'erDiagram\n  accTitle: Esquema de personas\n  personas {\n    int id PK\n  }\n  personas only one to zero or more pedidos : "personas que compran"';
    const written = writeSchema(
      tableRenamed(readSchema(source) as Schema, "personas", "gente").schema,
    );

    assert.equal(
      written,
      'erDiagram\n  accTitle: Esquema de personas\n  gente {\n    int id PK\n  }\n  gente only one to zero or more pedidos : "personas que compran"',
    );
  });

  test("finds a relation written the other way round instead of drawing it again", () => {
    const schema = readSchema(
      "erDiagram\n  compartidos }o--|| personas : persona_id\n  personas {\n    int id PK\n  }\n  compartidos {\n    int persona_id FK\n  }",
    ) as Schema;

    const made = related(schema, { table: "compartidos", index: 0 }, "personas") as Altered;

    assert.equal(made.schema, schema);
    assert.deepEqual(made.picked, { kind: "relation", index: 0 });
  });

  test("renames only a foreign key's relation, not another one that uses the same word", () => {
    const schema = readSchema(
      "erDiagram\n  pedidos ||--o{ historial : estado\n  pedidos {\n    text estado\n  }",
    ) as Schema;

    const written = writeSchema(
      columnChanged(schema, "pedidos", 0, { name: "estado_actual" }).schema,
    );

    assert.ok(written.includes("pedidos ||--o{ historial : estado\n"));
  });

  test("quotes in DBML the names it cannot read bare", () => {
    const schema = readSchema(
      "erDiagram\n  fecha-alta ||--o{ pedidos : alta_id\n  fecha-alta {\n    int id PK\n  }\n  pedidos {\n    int alta_id FK\n    text correo_electrónico\n  }",
    ) as Schema;
    const dbml = toDbml(schema);

    assert.ok(dbml.includes('Table "fecha-alta" {'));
    assert.ok(dbml.includes('  "correo_electrónico" text'));
    assert.ok(dbml.includes('Ref: pedidos.alta_id > "fecha-alta".id'));
  });

  test("keeps a backslash in a DBML name or note from closing its quotes early", () => {
    const schema = readSchema('erDiagram\n  pedidos {\n    text ruta "en C:\\"\n  }') as Schema;
    const dbml = toDbml(columnChanged(schema, "pedidos", 0, { name: "C:\\" }).schema);

    assert.ok(dbml.includes(`  "C:\\\\" text [note: 'en C:\\\\']`));
  });
});

describe("a schema written on one line", () => {
  test("is left to Mermaid, and stays read once it has lines of its own", () => {
    assert.equal(readSchema("erDiagram; A ||--o{ B : has"), null);
    assert.equal(readSchema("erDiagram\n  A ||--o{ B : has")?.tables.length, 2);
  });
});
