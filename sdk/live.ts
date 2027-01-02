import { call as ask, onAsked, unminded } from "./bridge.ts";
import type { LiveChangedArgs, TistyCall, TistyMethods } from "./types/1.1.d.ts";

type Hear = (args: LiveChangedArgs) => void;

// A plugin of an older API has this file too, and the types it checks with lack these calls.
const call = ask as TistyCall;
const onChanged = onAsked as (method: "live.changed", run: Hear) => void;

const hearing = new Map<string, Hear>();
// What Tisty tells of a watch before the page knows its name.
const early = new Map<string, LiveChangedArgs[]>();

onChanged("live.changed", (args) => {
  const hear = hearing.get(args.watch);
  if (hear) hear(args);
  else early.set(args.watch, [...(early.get(args.watch) ?? []), args]);
});

const itemsOf = (value: unknown): readonly unknown[] =>
  (value as { readonly items?: readonly unknown[] } | null)?.items ?? [];

const idOf = (item: unknown): unknown => (item as { readonly id?: unknown } | null)?.id ?? item;

/** What there was and what came after: an item with an id already there takes its place. */
function joined<V>(before: V, more: V): V {
  const items = new Map([...itemsOf(before), ...itemsOf(more)].map((one) => [idOf(one), one]));
  return { ...more, items: [...items.values()] };
}

/**
 * Reads something now and hears it again each time it changes, always whole. `hear` gets null when it can no longer be read.
 * What it gives back stops it, and closing the page does too.
 */
export async function watch<M extends keyof TistyMethods>(
  method: M,
  args: TistyMethods[M]["args"],
  hear: (value: TistyMethods[M]["value"] | null) => void,
): Promise<() => void> {
  type Value = TistyMethods[M]["value"];
  let last: Value | null = null;
  const { watch: name } = await call("live.watch", { method, args: { ...args } });
  const take: Hear = ({ kind, value }) => {
    if (kind === "over") last = null;
    else last = kind === "more" && last !== null ? joined(last, value as Value) : (value as Value);
    hear(last);
  };
  hearing.set(name, take);
  for (const one of early.get(name) ?? []) take(one);
  early.delete(name);
  return () => {
    hearing.set(name, () => {});
    unminded(call("live.drop", { watch: name }));
  };
}
