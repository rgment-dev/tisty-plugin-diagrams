import { reached } from "./reach.mjs";
import { ADDS, added } from "./reading.mjs";

const isEmpty = (contributes, ...kinds) => kinds.every((kind) => added(contributes, kind).length === 0);
const sheetsOf = (isOwn) => (one, id) => one.kind.startsWith(`${id}/`) === isOwn;

// What only shows a part of the plugin, and the pages it has Tisty open. A menu, a tree and a sheet run commands, so ui.commands is apart.
const SHOWN = {
  ...Object.fromEntries(["ui.views", "ui.trees", "ui.cards", "ui.blocks", "ui.capture"].map((id) => [id, { kind: ADDS[id], is: () => true }])),
  "ui.sheets": { kind: "sheets", is: sheetsOf(true) },
  "ui.sheets-others": { kind: "sheets", is: sheetsOf(false) },
  "ui.commands": { kind: "commands", is: () => true },
};
const isPart = (id, contributes) => Object.hasOwn(SHOWN, id) && (id !== "ui.commands" || isEmpty(contributes, "bars", "trees", "sheets"));

const MAIN = "index.html";
const RUN_IN_MAIN = ["ui.commands", "ui.capture", "ui.trees"];
// What has index.html work for the rest of the plugin, with nobody asking for a command.
const BEHIND = ["ui.trees", "share.provider", "events.hear", "files.hear", "clock.own"];

const isOpenedBy = (id, { id: plugin, contributes }, entry) =>
  (entry === MAIN && RUN_IN_MAIN.includes(id)) ||
  added(contributes, SHOWN[id].kind).some((one) => SHOWN[id].is(one, plugin) && [one.entry, one.page, one.window, one.picture].includes(entry));

// Those that do nothing but open their calls. Any other also has Tisty tell, show or send something with no call, which nobody sees here.
const ONLY_CALLS = ["tasks.write", "tasks.change", "tasks.close", "docs.write", "docs.add", "docs.organize", "blocks.write", "files.add", "store.own", "network.fetch", "ui.copy", "ui.save"];
// What is read also goes with a command, an option or an event, so it counts only in a plugin with none of them.
const READS = ["tasks.read", "docs.read"];
const TOLD_WITH = ["commands", "bars", "blocks", "cards", "sheets", "trees"];

const isOnlyCalled = (id, contributes, asked) =>
  id === "docs.write"
    ? isEmpty(contributes, "sheets")
    : ONLY_CALLS.includes(id) || (READS.includes(id) && isEmpty(contributes, ...TOLD_WITH) && !asked.has("events.hear") && !asked.has("links.read"));

/// What a person could say no to and lose only a part, and the manifest requires. It says nothing where it is not sure,
/// nor of what a part that is required itself cannot do without.
export function partly(told, files, named) {
  const { permissions, contributes, methods, also, may } = told;
  const asked = new Set(permissions.map((one) => one.id));
  const required = permissions.filter((one) => one.required === true).map((one) => one.id);
  const once = required.filter((id) => permissions.filter((one) => one.id === id).length === 1);
  const { pages, strays } = reached(files, told.entries, methods);
  const callsOf = (codes) => [...named(codes, methods)];
  const loose = callsOf(strays);
  const uses = pages.map((one) => ({ ...one, calls: callsOf(one.codes) }));

  const mayOpen = (id) => (name) => [methods, also, may].some((all) => all?.[name]?.includes(id)) || (READS.includes(id) && ["ui.copy", "ui.open"].includes(name));
  const opens = (id) => (name) => also?.[name]?.includes(id) || (methods[name].includes(id) && !methods[name].some((one) => one !== id && asked.has(one)));
  const isUnusedBut = (id, isThere) => !loose.some(mayOpen(id)) && uses.every((one) => isThere(one) || (one.whole && !one.calls.some(mayOpen(id))));

  const parts = once.filter((id) => isPart(id, contributes) && isUnusedBut(id, ({ entry }) => isOpenedBy(id, told, entry)));
  const warned = [];
  if (parts.length > 1) {
    warned.push(`manifest.json requires ${parts.join(" and ")}, and each only shows its own part: with "required": false on what the plugin can do without, who says no loses that part and nothing more`);
  }
  if (pages.length < 2) return warned;
  const isNeeded = (entry) => (entry === MAIN && (told.awake || BEHIND.some((id) => asked.has(id)))) || required.some((id) => Object.hasOwn(SHOWN, id) && isOpenedBy(id, told, entry));
  for (const id of once.filter((one) => isOnlyCalled(one, contributes, asked))) {
    const [one, ...others] = uses.filter(({ calls }) => calls.some(mayOpen(id)));
    if (!one || others.length > 0 || isNeeded(one.entry) || !one.calls.some(opens(id)) || !isUnusedBut(id, (page) => page === one)) continue;
    warned.push(`manifest.json requires ${id}, and only ${one.entry} uses it: with "required": false, who says no loses that part and nothing more`);
  }
  return warned;
}
