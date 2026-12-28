import assert from "node:assert/strict";
import { describe, test } from "node:test";
import type { Rect } from "../../../src/ui/studio/graphlayout.ts";
import type { Scene } from "../../../src/ui/studio/scenes.ts";
import "./load.ts";

const { readClasses } = await import("../../../src/ui/studio/classes.ts");
const { readFlow } = await import("../../../src/ui/studio/flow.ts");
const { crossEachOther, endWordBox, overlaps, routeOf, routesOf, sharedRun } = await import(
  "../../../src/ui/studio/flowroutes.ts"
);
const { layered } = await import("../../../src/ui/studio/graphlayout.ts");
const { pillSize } = await import("../../../src/ui/studio/picture.ts");
const { pictureBounds } = await import("../../../src/ui/studio/pictures.ts");
const { classScene, flowScene } = await import("../../../src/ui/studio/scenes.ts");
const { routesIn, shapesSaid, shapesSaidOnce } = await import("../../../src/ui/studio/wiring.ts");
import type { Edge, InternalNode } from "@xyflow/react";

const GUIDE = `flowchart TD
  A[Aparece algo] --> B{¿Lo vas a hacer,<br/>o a volver a leer?}
  B -->|Hacerlo| T[Una tarea]
  B -->|Volver a leerlo| D[Un documento]
  B -->|Todavía no lo sé| I[Una idea en la<br/>Lluvia de ideas]
  I -->|Convertir en tarea| T
  I -->|Anexar a un documento| D
  T --> P[Su página: notas, pasos,<br/>archivos, grabaciones]
  D --> G[Léelo, corrígelo y amplíalo<br/>durante años]`;

const SKIPPED = `flowchart TD
  A[Uno] --> B[Dos]
  B --> C[Tres]
  A -->|Saltar del paso| C`;

const ACROSS = `flowchart LR
  A[Pide] -->|Enviar al cliente para revisar| B[Revisa]`;

const BACK = `flowchart LR
  A[Pide] --> B[Revisa]
  B -->|Volver a revisar todo| A`;

const UPWARD = `flowchart BT
  A[Pide] -->|Enviar al cliente para revisar| B[Revisa]`;

const LEFTWARD = `flowchart RL
  A[Pide] -->|Enviar al cliente para revisar| B[Revisa]`;

const TWICE = `flowchart LR
  A{Uno} --> B{Dos}
  A -->|yes| B`;

const OWNED = `classDiagram
  class Animal
  class Leg
  Animal "1" *-- "many" Leg : tiene`;

const PUMPED = `flowchart TD
  Tank[Rain tank] --> Check{Enough pressure?}
  Check -->|yes| Drip[Drip line to the beds]
  Check -->|no| Pump[Pump to the beds]`;

const FILLED = `flowchart TD
  Tank{Rain tank full?} -->|yes| Drip[Drip line to the beds]
  Tank -->|no| Pump[Pump]
  Pump --> Drip`;

const rect = (x: number, y: number, wide = 100, tall = 40): Rect => ({ x, y, wide, tall });

const runsOf = (way: readonly { x: number; y: number }[]) =>
  way
    .slice(1)
    .map((one, at) => ({
      x: Math.min(way[at].x, one.x),
      y: Math.min(way[at].y, one.y),
      wide: Math.abs(one.x - way[at].x),
      tall: Math.abs(one.y - way[at].y),
    }))
    .filter((run) => run.wide || run.tall);

const flowOf = (source: string) => {
  const flow = readFlow(source);
  if (!flow) throw new Error(`does not read: ${source}`);
  return flowScene(flow);
};

const classesOf = (source: string) => {
  const diagram = readClasses(source);
  if (!diagram) throw new Error(`does not read: ${source}`);
  return classScene(diagram);
};

const routedIn = (scene: Scene) => {
  const shapes = [...scene.laid.at.values()];
  const joints = scene.joints.map((one) => ({
    from: scene.laid.at.get(one.from) as Rect,
    to: scene.laid.at.get(one.to) as Rect,
    label: one.label,
    startLabel: one.startLabel,
    endLabel: one.endLabel,
    fromMiddle: one.fromMiddle,
    toMiddle: one.toMiddle,
  }));
  return { shapes, joints, routes: routesOf(joints, shapes) };
};

const crowdingIn = (scene: Scene) => {
  const { shapes, joints, routes } = routedIn(scene);
  const crossed = routes.flatMap((route, at) => {
    const others = shapes.filter((one) => one !== joints[at].from && one !== joints[at].to);
    return runsOf(route.way).some((run) => others.some((one) => overlaps(run, one)))
      ? [joints[at].label || `${at}`]
      : [];
  });
  const ends = routes.flatMap((route, at) => [
    ...(joints[at].startLabel
      ? [endWordBox(route.from, route.fromSide, joints[at].startLabel as string)]
      : []),
    ...(joints[at].endLabel
      ? [endWordBox(route.to, route.toSide, joints[at].endLabel as string)]
      : []),
  ]);
  const words = routes.flatMap((route, at) => {
    const said = joints[at].label;
    if (!said) return [];
    const { wide, tall } = pillSize(said);
    return [{ said, box: { x: route.labelX - wide / 2, y: route.labelY - tall / 2, wide, tall } }];
  });
  const bounds = pictureBounds(scene);
  const lines = routes.map((route, at) => ({ said: joints[at].label, runs: runsOf(route.way) }));
  const ownRuns = (said: string) => lines.find((line) => line.said === said)?.runs ?? [];
  const covering = words.flatMap((one) => [
    ...(shapes.some((shape) => overlaps(one.box, shape)) ? [`${one.said} / a shape`] : []),
    ...(ends.some((end) => overlaps(one.box, end)) ? [`${one.said} / an end word`] : []),
    ...words
      .filter((other) => other !== one && overlaps(one.box, other.box))
      .map((other) => `${one.said} / ${other.said}`),
    ...lines
      .filter(
        (line) =>
          line.said !== one.said &&
          line.runs.some((run) => overlaps(one.box, run) && !sharedRun(run, ownRuns(one.said))),
      )
      .map((line) => `${one.said} / the line of ${line.said || "an arrow"}`),
    ...(one.box.x < bounds.x ||
    one.box.y < bounds.y ||
    one.box.x + one.box.wide > bounds.x + bounds.wide ||
    one.box.y + one.box.tall > bounds.y + bounds.tall
      ? [`${one.said} / out of the drawing`]
      : []),
  ]);
  return { crossed, covering };
};

type Run = ReturnType<typeof runsOf>[number];

const sharedPart = (own: Run, other: Run): Run => {
  const x = Math.max(own.x, other.x);
  const y = Math.max(own.y, other.y);
  const wide = Math.min(own.x + own.wide, other.x + other.wide) - x;
  const tall = Math.min(own.y + own.tall, other.y + other.tall) - y;
  return { x, y, wide, tall };
};

const lastOf = (way: readonly { x: number; y: number }[], length: number) => {
  const [before, tip] = way.slice(-2);
  const part = Math.min(1, length / Math.hypot(before.x - tip.x, before.y - tip.y));
  const back = { x: tip.x + (before.x - tip.x) * part, y: tip.y + (before.y - tip.y) * part };
  return runsOf([back, tip])[0];
};

const farFrom = (spot: { x: number; y: number }, runs: readonly Run[]) =>
  Math.min(
    ...runs.map((run) =>
      Math.hypot(
        Math.max(run.x - spot.x, 0, spot.x - run.x - run.wide),
        Math.max(run.y - spot.y, 0, spot.y - run.y - run.tall),
      ),
    ),
  );

const node = (id: string, x: number, y: number, shape = "process") =>
  ({
    id,
    type: "shape",
    data: { shape },
    internals: { positionAbsolute: { x, y } },
    measured: { width: 100, height: 40 },
  }) as unknown as InternalNode;

const endsInto = (scene: Scene, target: string) => {
  const { routes } = routedIn(scene);
  return routes
    .filter((_, at) => scene.joints[at].to === target)
    .map((one) => `${one.to.x} ${one.to.y}`);
};

describe("a crowded drawing", () => {
  test("spreads arrows along a side across too, and keeps curved or slanted outlines at their middle", () => {
    const across = flowOf(`flowchart LR
  A[Uno] --> C[Tres]
  B[Dos] --> C`);
    const cylinder = flowOf(`flowchart TD
  A[Uno] --> D[(Base)]
  B[Dos] --> D`);
    const slanted = flowOf(`flowchart TD
  A[Uno] --> D[/Entrada/]
  B[Dos] --> D`);

    assert.equal(new Set(endsInto(across, "C")).size, 2);
    assert.equal(new Set(endsInto(cylinder, "D")).size, 1);
    assert.equal(new Set(endsInto(slanted, "D")).size, 1);
  });

  test("spreads a window's wires by each shape's kind, apart into a box and at a diamond's middle", () => {
    const edges: Edge[] = [
      { id: "one", source: "a", target: "c" },
      { id: "two", source: "b", target: "c" },
      { id: "three", source: "e", target: "d" },
      { id: "four", source: "f", target: "d" },
    ];
    const lookup = new Map([
      ["a", node("a", 0, 0)],
      ["b", node("b", 200, 0)],
      ["c", node("c", 100, 200)],
      ["e", node("e", 600, 0)],
      ["f", node("f", 800, 0)],
      ["d", node("d", 700, 200, "decision")],
    ]);

    const routes = routesIn(edges, shapesSaid(lookup), lookup);
    const at = (id: string) => JSON.stringify(routes.get(id)?.to);

    assert.notEqual(at("one"), at("two"));
    assert.equal(at("three"), at("four"));
  });

  test("brings arrows meeting one side of a shape in at points of their own, crossing none, and a diamond's at its middle", () => {
    const scene = flowOf(GUIDE);
    const { routes, joints } = routedIn(scene);
    const into = new Map<string, number[]>();
    routes.forEach((route, at) => {
      if (joints[at].toMiddle) return;
      const key = `${scene.joints[at].to} ${route.toSide}`;
      into.set(key, [...(into.get(key) ?? []), route.to.x + route.to.y]);
    });
    const crossings = routes.flatMap((route, at) =>
      routes.flatMap((other, next) =>
        next <= at
          ? []
          : runsOf(route.way).some((run) =>
                runsOf(other.way).some((theirs) => crossEachOther(run, theirs)),
              )
            ? [`${joints[at].label || at} / ${joints[next].label || next}`]
            : [],
      ),
    );
    const fromTheDiamond = routes.filter((_, at) => scene.joints[at].from === "B");

    for (const [side, ends] of into) assert.equal(new Set(ends).size, ends.length, side);
    assert.equal(
      [...into.values()].some((ends) => ends.length > 1),
      true,
    );
    const sharing = routes.flatMap((route, at) =>
      routes.flatMap((other, next) => {
        if (next <= at) return [];
        const middle = (one: number, two: number, end: "from" | "to") =>
          scene.joints[one][end] === scene.joints[two][end] &&
          joints[one][end === "from" ? "fromMiddle" : "toMiddle"];
        if (middle(at, next, "from") || middle(at, next, "to")) return [];
        return runsOf(route.way).some((run) => sharedRun(run, runsOf(other.way)))
          ? [`${joints[at].label || at} / ${joints[next].label || next}`]
          : [];
      }),
    );
    assert.deepEqual(crossings, []);
    assert.deepEqual(sharing, []);
    assert.equal(new Set(fromTheDiamond.map((one) => `${one.from.x} ${one.from.y}`)).size, 1);
  });

  test("runs an arrow round a shape that stands in its way, and as before when none does", () => {
    const from = rect(100, 0);
    const to = rect(0, 240);
    const between = rect(100, 120);

    const round = routeOf(from, to, [from, to, between]);
    const open = routeOf(from, to, [from, to]);

    assert.equal(
      runsOf(round.way).some((run) => overlaps(run, between)),
      false,
    );
    assert.equal(open.path, routeOf(from, to).path);
  });

  test("sets shapes apart, in a row and between rows, for the words on the arrows between them", () => {
    const sizes = new Map(["a", "b", "c"].map((id) => [id, { wide: 100, tall: 40 }]));
    const edges = [
      ["a", "b"],
      ["a", "c"],
    ] as const;
    const words = {
      aside: new Map([
        ["b", 200],
        ["c", 200],
      ]),
      along: [150, 0],
    };

    const tight = layered(["a", "b", "c"], edges, sizes, "TB");
    const roomy = layered(["a", "b", "c"], edges, sizes, "TB", words);
    const apart = (laid: typeof tight) =>
      (laid.at.get("c")?.x ?? 0) - ((laid.at.get("b")?.x ?? 0) + 100);
    const below = (laid: typeof tight) =>
      (laid.at.get("b")?.y ?? 0) - ((laid.at.get("a")?.y ?? 0) + 40);

    assert.equal(apart(tight), 56);
    assert.ok(Math.abs(below(tight) - 78.4) < 0.005);
    assert.equal(apart(roomy), 200);
    assert.ok(Math.abs(below(roomy) - 198) < 0.005);
  });

  for (const [name, scene] of [
    ["the guide's first diagram", flowOf(GUIDE)],
    ["an arrow that skips the shape in line with it", flowOf(SKIPPED)],
    ["a long word on a left-to-right arrow", flowOf(ACROSS)],
    ["a long word on an arrow that comes back", flowOf(BACK)],
    ["a long word on a bottom-to-top arrow", flowOf(UPWARD)],
    ["a long word on a right-to-left arrow", flowOf(LEFTWARD)],
    ["two arrows along the same line, one with a word", flowOf(TWICE)],
    ["a relation with words at its ends", classesOf(OWNED)],
  ] as const) {
    test(`draws ${name} with no arrow behind a shape and no word over another, all inside the drawing`, () => {
      assert.deepEqual(crowdingIn(scene), { crossed: [], covering: [] });
    });
  }

  for (const [name, source] of [
    ["two answers that leave a diamond together", PUMPED],
    ["two answers beside an arrow that joins one of them", FILLED],
  ] as const) {
    test(`keeps each word on its own stretch and off its tip, with ${name}`, () => {
      const { joints, routes } = routedIn(flowOf(source));
      const runs = routes.map((route) => runsOf(route.way));
      const answer = (said: string) => joints.findIndex((one) => one.label === said);

      for (const [said, other] of [
        ["yes", "no"],
        ["no", "yes"],
      ] as const) {
        const at = answer(said);
        const spot = { x: routes[at].labelX, y: routes[at].labelY };
        const { wide, tall } = pillSize(said);
        const box = { x: spot.x - wide / 2, y: spot.y - tall / 2, wide, tall };
        const shared = runs
          .flatMap((others, next) => (next === at ? [] : others))
          .flatMap((theirs) =>
            runs[at].filter((own) => sharedRun(own, [theirs])).map((own) => sharedPart(own, theirs)),
          );

        assert.notEqual(shared.length, 0, `${said} shares no stretch`);
        assert.equal(
          shared.some((run) => overlaps(box, run)),
          false,
          `${said} is on a shared stretch`,
        );
        assert.equal(overlaps(box, lastOf(routes[at].way, 10)), false, `${said} is over its tip`);
        assert.ok(
          farFrom(spot, runs[at]) < farFrom(spot, runs[answer(other)]),
          `${said} is nearer the line of ${other}`,
        );
      }
    });
  }

  test("lays a window's wires once per change, and again when a shape moves", () => {
    const edges: Edge[] = [{ id: "e", source: "a", target: "b", data: { label: "sigue" } }];
    const still = new Map([
      ["a", node("a", 0, 0)],
      ["b", node("b", 0, 200)],
    ]);
    const moved = new Map([
      ["a", node("a", 0, 0)],
      ["b", node("b", 300, 200)],
    ]);

    const first = routesIn(edges, shapesSaid(still), still);
    const again = routesIn(edges, shapesSaid(still), still);
    const after = routesIn(edges, shapesSaid(moved), moved);

    assert.equal(again, first);
    assert.notEqual(after, first);
    assert.deepEqual(after.get("e")?.to, { x: 300, y: 220 });
  });

  test("reads where the shapes stand once per change of the window, for every wire", () => {
    const state = { nodeLookup: new Map([["a", node("a", 0, 0)]]) };

    const first = shapesSaidOnce(state);
    state.nodeLookup.set("b", node("b", 0, 200));

    assert.equal(shapesSaidOnce(state), first);
    assert.notEqual(shapesSaidOnce({ ...state }), first);
  });
});
