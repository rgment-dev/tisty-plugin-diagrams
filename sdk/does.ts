// Written by scripts/plugin-kit.mjs from the contract of the plugin API: do not edit.

export type Does = "reads" | "writes" | "asks";

// By area, since a whole name in quotes counts as a call the plugin makes.
const DOES: Readonly<Record<string, Readonly<Record<string, Does>>>> = {
  activity: {
    get: "reads",
  },
  clock: {
    list: "reads",
    set: "writes",
  },
  device: {
    findPrograms: "reads",
    record: "asks",
  },
  docs: {
    createFolder: "writes",
    move: "writes",
    removeEntries: "writes",
    setFields: "writes",
  },
  drafts: {
    drop: "writes",
    get: "reads",
    hold: "writes",
    save: "writes",
  },
  files: {
    add: "writes",
    forgetAside: "asks",
    list: "reads",
    listAside: "reads",
    putBack: "asks",
    read: "asks",
    setAside: "asks",
  },
  history: {
    compare: "asks",
    get: "asks",
    keep: "writes",
    list: "reads",
    restore: "asks",
  },
  live: {
    drop: "reads",
    watch: "reads",
  },
  mirror: {
    drop: "asks",
    list: "reads",
    pause: "writes",
    run: "writes",
    set: "asks",
  },
  network: {
    askSite: "asks",
    signIn: "asks",
  },
  places: {
    ask: "asks",
    list: "reads",
  },
  processes: {
    drop: "writes",
    keep: "asks",
    list: "reads",
  },
  reviews: {
    drop: "writes",
    list: "reads",
    open: "asks",
    outcome: "reads",
    propose: "writes",
  },
  store: {
    getAll: "reads",
  },
  tasks: {
    close: "writes",
    update: "writes",
  },
  texts: {
    draw: "reads",
    openLink: "asks",
  },
};

/** What `method` does, or null for one of the first version. */
export const doesOf = (method: string): Does | null => {
  const [area = "", call = ""] = method.split(".");
  return DOES[area]?.[call] ?? null;
};
