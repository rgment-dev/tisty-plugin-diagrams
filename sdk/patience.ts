// Written by scripts/plugin-kit.mjs from the contract of the plugin API: do not edit.

// Past the turn a call may wait for and the time Tisty then takes to do it.
const LATEST_ANSWER_MS = 35_000;

// Tisty answers these once the person has, or once they are written: given up on, a yes is lost or a write is sent twice.
// By area, since a whole name in quotes counts as a call the plugin makes.
const NEVER_LATE: Readonly<Record<string, readonly string[]>> = {
  agents: [
    "addLead",
    "copyRule",
    "createHook",
    "createRule",
    "createSkill",
    "keep",
    "moveSkill",
    "openImport",
    "resolveChange",
    "resolveDraft",
    "resolveShort",
    "runHook",
    "runSync",
    "setHeader",
    "setHere",
    "setHook",
    "setHookEntry",
    "setMeterMark",
    "setSync",
  ],
  block: [
    "update",
  ],
  clock: [
    "set",
  ],
  device: [
    "record",
  ],
  docs: [
    "addEntry",
    "append",
    "create",
    "createFolder",
    "deleteEntry",
    "move",
    "moveEntry",
    "removeEntries",
    "setFields",
    "unflag",
    "update",
    "updateEntry",
  ],
  drafts: [
    "drop",
    "hold",
    "save",
  ],
  files: [
    "add",
    "forgetAside",
    "putBack",
    "read",
    "setAside",
  ],
  history: [
    "compare",
    "get",
    "keep",
    "restore",
  ],
  linked: [
    "ask",
    "propose",
    "resolve",
  ],
  mirror: [
    "drop",
    "pause",
    "run",
    "set",
  ],
  network: [
    "askSite",
    "fetch",
    "signIn",
  ],
  permissions: [
    "ask",
  ],
  places: [
    "ask",
  ],
  processes: [
    "drop",
    "keep",
    "run",
  ],
  reviews: [
    "drop",
    "open",
    "propose",
  ],
  store: [
    "delete",
    "set",
  ],
  tasks: [
    "addNote",
    "close",
    "create",
    "update",
  ],
  texts: [
    "openLink",
  ],
  ui: [
    "save",
  ],
};

/** How long to wait for what `method` answers, or null for as long as it takes. */
export const patienceFor = (method: string): number | null => {
  const [area = "", call = ""] = method.split(".");
  return NEVER_LATE[area]?.includes(call) ? null : LATEST_ANSWER_MS;
};
