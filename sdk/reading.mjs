import { lstatSync, readdirSync, readFileSync, realpathSync } from "node:fs";
import { isAbsolute, join, relative, sep } from "node:path";
import { deflateRawSync } from "node:zlib";
import { RULES } from "./rules.mjs";

export const ADDS = { "ui.commands": "commands", "ui.views": "views", "ui.bars": "bars", "ui.blocks": "blocks", "ui.capture": "captures", "ui.trees": "trees", "settings.own": "settings", "ui.cards": "cards" };

export const added = (contributes, kind) => contributes[kind] ?? [];

/// Whether one of its creates is a whole document, and no block of its own.
export const startsWhole = (contributes) => added(contributes, "create").some(({ language }) => language === undefined);

export function real(path) {
  try {
    return realpathSync.native(path);
  } catch {
    return realpathSync(path);
  }
}

/// Where something of the folder is, or an error when its name or a link leads out of it.
export function inside(folder, name) {
  const at = join(folder, name);
  const led = relative(real(folder), real(at));
  if (isAbsolute(name) || isAbsolute(led) || led.split(sep)[0] === "..") throw new Error(`${name} leads out of the folder of the plugin`);
  return at;
}

export const filesIn = (root) =>
  readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((one) => !one.isDirectory())
    .map((one) => relative(root, join(one.parentPath, one.name)).replaceAll("\\", "/"))
    .sort();

const SERVED = /^[A-Za-z0-9_-][A-Za-z0-9_.-]*$/;
const MAIN = "index.html";
const zipped = (name, bytes) => deflateRawSync(bytes).length + 76 + 2 * Buffer.byteLength(name);
const CLOSING = 22;

// From when, never until when: every later Tisty with the same major number runs it.
const FIRST = /^>=\s*(\d+)(?:\.(\d+)(?:\.(\d+)(?:-[\dA-Za-z.-]+)?)?)?$/;
const STARTS = /^starts\/[a-z][a-z0-9-]*\.[a-z][a-z0-9-]*$/;
const TONGUES = ["es", "en", "fr"];

const TOLD_APART = ["list", "folder", "root", "event", "kind"];

// Which reasons have no words in a language Tisty speaks: English is the manifest's own.
function unsaid(permissions, locales) {
  const lacking = TONGUES.filter((one) => one !== "en").map((tongue) => {
    const said = locales[tongue]?.permissions ?? {};
    const names = permissions.flatMap((one) => {
      const by = TOLD_APART.find((field) => one[field] !== undefined);
      const apart = by ? `${one.id} ${by}:${one[by]}` : one.id;
      const once = permissions.filter(({ id }) => id === one.id).length < 2;
      if (Object.hasOwn(said, apart) || (once && Object.hasOwn(said, one.id))) return [];
      return [once ? one.id : apart];
    });
    return [tongue, names];
  });
  return Object.fromEntries(lacking.filter(([, names]) => names.length > 0));
}

function localesIn(bytes, refused) {
  const found = TONGUES.filter((one) => bytes.has(`locales/${one}.json`)).map((tongue) => {
    try {
      const said = JSON.parse(bytes.get(`locales/${tongue}.json`).toString("utf8"));
      if (said !== null && typeof said === "object") return [tongue, said];
    } catch {}
    refused.push(`locales/${tongue}.json is not the JSON Tisty reads`);
    return [tongue, {}];
  });
  return Object.fromEntries(found);
}

function unstartable(contributes, bytes, limits) {
  const wrong = [];
  const creates = added(contributes, "create");
  if (creates.length > limits.creates) wrong.push(`manifest.json contributes ${creates.length} create, over the ${limits.creates} it may`);
  for (const { id, language, starts = [] } of creates) {
    if (language !== undefined && !contributes.blocks.some((one) => one.language === language)) wrong.push(`create ${id} writes ${language}, a block manifest.json does not declare`);
    if (starts.length === 0) wrong.push(`create ${id} has nothing to start from`);
    if (starts.length > limits.starts) wrong.push(`create ${id} has ${starts.length} starts, over the ${limits.starts} it may`);
    for (const { source } of starts) {
      if (!STARTS.test(source)) {
        wrong.push(`${source} is not a file right under starts/`);
        continue;
      }
      if (!bytes.has(source)) wrong.push(`the package has no ${source}, which create ${id} starts from`);
      for (const name of [source, ...TONGUES.map((one) => source.replace(".", `.${one}.`))]) {
        const said = bytes.get(name);
        if (!said) continue;
        if (said.length > limits.start_bytes) wrong.push(`${name} is over ${limits.start_bytes} bytes`);
        if (said.toString("utf8").trim() === "") wrong.push(`${name} is empty`);
      }
    }
  }
  return wrong;
}

const MOST = {
  bars: "barsMost",
  blocks: "blocksMost",
  captures: "capturesMost",
  cards: "cardsMost",
  commands: "commandsMost",
  settings: "settingsMost",
  sheets: "sheetsMost",
  trees: "treesMost",
  views: "viewsMost",
};
const MOST_BESIDE = { bundles: "bundlesMost", categories: "categoriesMost", documents: "documentsMost", linked: "linkedMost", uses: "usesMost" };

const over = (what, text, most) =>
  typeof text === "string" && [...text].length > most ? [`${what} has ${[...text].length} characters, over the ${most} it may`] : [];

/// What it is found by past what Tisty takes, in the manifest and in each language.
function unfindable(where, { keywords = [], about }) {
  const { limits } = RULES.manifest;
  if (!Array.isArray(keywords)) return [`${where} has keywords that are not a list: write them as ["git", "review"]`];
  return [
    ...(keywords.length > limits.keywordsMost ? [`${where} has ${keywords.length} in keywords, over the ${limits.keywordsMost} it may`] : []),
    ...(new Set(keywords.map((one) => String(one).toLowerCase())).size < keywords.length ? [`${where} says one of its keywords twice`] : []),
    ...keywords.flatMap((one) => over(`the keyword "${one}" of ${where}`, one, limits.keywordCharacters)),
    ...over(`the about of ${where}`, about, limits.aboutCharacters),
  ];
}

/// Whether it says what it is filed under. Tisty passes over what it does not know, and nobody would find it there.
export function unfiled({ categories = [] }, known = RULES.categories) {
  const among = `one or two of ${known.join(", ")}`;
  if (categories.length === 0) return [`manifest.json has no categories: say ${among}`];
  if (new Set(categories).size < categories.length) return ["manifest.json says the same category twice"];
  return categories
    .filter((one) => !known.includes(one))
    .map((one) => `manifest.json says "${one}" among its categories, which is none of Tisty's: say ${among}, and keep words of your own for keywords`);
}

const DRAWN = "path:";
const LONGEST_DRAWN = 1024;
const MOST_DIGITS = 4;
const TOLD = { H: 1, V: 1, M: 2, L: 2, T: 2, S: 4, Q: 4, C: 6, A: 7 };

/// Whether it is a drawing of its own as Tisty takes one: the `d` of one SVG path, some of it on the square of 24.
export function isDrawn(icon) {
  if (typeof icon !== "string" || !icon.startsWith(DRAWN)) return false;
  const line = icon.slice(DRAWN.length);
  if (line.length > LONGEST_DRAWN || !/^[Mm]/.test(line)) return false;
  let read = 0;
  const next = (pattern) => {
    pattern.lastIndex = read;
    const found = pattern.exec(line);
    if (found) read = pattern.lastIndex;
    return found;
  };
  const number = () => {
    const [said, whole, part] = next(/[+-]?(\d*)(\.\d*)?/y);
    return whole.length > MOST_DIGITS || part === "." || !/\d/.test(said) ? undefined : Number(said);
  };
  const flag = () => next(/[01]/y)?.[0];
  const isOn = (point) => point.every((one) => one >= 0 && one <= 24);
  let [at, begun, shows] = [[0, 0], [0, 0], false];
  while (read < line.length) {
    const said = line[read++];
    if (said === " ") continue;
    const command = said.toUpperCase();
    if (command === "Z") {
      at = begun;
      continue;
    }
    if (!/[A-Za-z]/.test(said) || !Object.hasOwn(TOLD, command)) return false;
    next(/ */y);
    let moves = command === "M";
    do {
      const told = [];
      for (let n = 0; n < TOLD[command]; n++) {
        if (n > 0) next(/ *,? */y);
        told.push(command === "A" && (n === 3 || n === 4) ? flag() : number());
      }
      if (told.includes(undefined)) return false;
      const from = said === command ? [0, 0] : at;
      const last = told.at(-1);
      const to = command === "H" ? [from[0] + last, at[1]] : command === "V" ? [at[0], from[1] + last] : [from[0] + told.at(-2), from[1] + last];
      if (moves) begun = to;
      else shows ||= isOn(at) || isOn(to);
      at = to;
      moves = false;
    } while (next(/ *,? *(?=[\d+.-])/y));
  }
  return shows;
}

// The fences Tisty draws itself, whatever is installed.
const ITS_OWN = ["mmd", "widget", "math"];
const LONGEST_LANGUAGE = 32;

/// Whether it is a language that is nobody's, as "csv": any plugin may offer to draw it, and the person says which one does.
export const isOpen = (language) =>
  typeof language === "string" && language.length <= LONGEST_LANGUAGE && /^[a-z][a-z0-9+#._-]*$/.test(language) && language !== "mermaid" && !ITS_OWN.includes(language);

/// What the manifest says past what Tisty takes, and each name in it that is none of Tisty's.
export function misfit(said) {
  const { limits, ...names } = RULES.manifest;
  const contributes = said.contributes ?? {};
  const wrong = [];
  const counted = (what, all, most) => {
    if ((all ?? []).length > most) wrong.push(`manifest.json has ${all.length} in ${what}, over the ${most} it may`);
  };
  const worded = (what, text, most) => wrong.push(...over(what, text, most));
  const drawn = (what, name, list) => {
    const isOwn = list === "icons" && isDrawn(name);
    if (typeof name === "string" && !isOwn && !names[list].includes(name)) wrong.push(`${what} is "${name}", which is none of manifest.${list} in sdk/rules.json`);
  };
  worded("its id", said.id, limits.idCharacters);
  worded("its name", said.name, limits.nameCharacters);
  worded("its description", said.description, limits.descriptionCharacters);
  drawn("its icon", said.icon, "icons");
  for (const { id, why } of said.permissions ?? []) worded(`the why of ${id}`, why, limits.whyCharacters);
  for (const [kind, limit] of Object.entries(MOST_BESIDE)) counted(kind, said[kind], limits[limit]);
  for (const [kind, limit] of Object.entries(MOST)) counted(`contributes.${kind}`, contributes[kind], limits[limit]);
  for (const kind of ["bars", "blocks", "captures", "cards", "commands", "create", "settings", "views"]) {
    for (const one of contributes[kind] ?? []) {
      const name = `${one.id ?? one.language} of ${kind}`;
      worded(`the title of ${name}`, one.title, kind === "settings" ? limits.settingTitleCharacters : limits.titleCharacters);
      drawn(`the icon of ${name}`, one.icon, "icons");
    }
  }
  for (const { kind, row } of contributes.sheets ?? []) {
    worded(`the title of the row of ${kind}`, row?.title, limits.titleCharacters);
    drawn(`the icon of the row of ${kind}`, row?.icon, "icons");
  }
  for (const { id, icon } of (contributes.trees ?? []).flatMap(({ sections = [] }) => sections)) {
    drawn(`the icon of ${id} of sections`, icon, "icons");
  }
  for (const { id, folder, hides, opens } of contributes.trees ?? []) {
    const name = `${id} of trees`;
    worded(`the name of the folder of ${name}`, folder?.title, limits.folderCharacters);
    drawn(`the icon of the folder of ${name}`, folder?.icon, "folder_icons");
    drawn(`the hue of the folder of ${name}`, folder?.hue, "folder_hues");
    counted(`the opens of ${name}`, opens, limits.opensMost);
    for (const one of Array.isArray(hides) ? hides : []) drawn(`an option that ${name} hides`, one, "folder_options");
  }
  for (const kind of ["sheets", "cards"]) {
    for (const { id, kind: type, panel, hides } of contributes[kind] ?? []) {
      const name = `${id ?? type} of ${kind}`;
      drawn(`the panel of ${name}`, panel, "panels");
      for (const one of Array.isArray(hides) ? hides : []) drawn(`an option that ${name} hides`, one, "doc_options");
    }
  }
  for (const { id, shows } of contributes.cards ?? []) {
    for (const one of Array.isArray(shows) ? shows : []) drawn(`what ${id} of cards shows`, one, "card_shows");
  }
  for (const { id, folder } of contributes.create ?? []) {
    drawn(`the icon of the folder of ${id}`, folder?.icon, "folder_icons");
    drawn(`the hue of the folder of ${id}`, folder?.hue, "folder_hues");
  }
  return wrong;
}

/// Whether the id is one this plugin may have: Tisty keeps some for its own, which take no other.
export function misnamed(id, official = false) {
  const own = RULES.reserved.includes(id) || id.startsWith(RULES.reserved_prefix);
  if (own === official) return [];
  return [own ? `the id "${id}" belongs to a plugin of Tisty` : `the id "${id}" is not one of Tisty's own`];
}

/// Whether it asks for a Tisty that came before the API it is written for. A candidate counts as its release.
export function tooEarly({ api, tisty }, since = RULES.since) {
  const first = since[String(api).split(".", 2).join(".")];
  const asked = FIRST.exec(tisty)?.slice(1).map((one) => Number(one ?? 0));
  if (!first || !asked) return [];
  const known = first.split(".").map(Number);
  const at = known.findIndex((one, place) => one !== asked[place]);
  if (at < 0 || asked[at] > known[at]) return [];
  return [`manifest.json says "${tisty}" as its tisty, and the first that has the API ${api} is ${first}: an older one would install the plugin and lack its calls, so say ">=${first}"`];
}

export const isOlder = (api, since) => {
  const [asked, first] = [api, since].map((one) => String(one).split(".").map(Number));
  return asked[0] < first[0] || (asked[0] === first[0] && asked[1] < first[1]);
};

const namesItsFolder = ({ where, title, when }) => where === "folder" && String(title).includes("{name}") && when?.agents !== "assistant";

/// What it uses of a later API than the one it asks for: an older Tisty would take the plugin, and lack that.
export function behind({ api, icon, permissions = [], uses = [], contributes = {} }, calls = []) {
  const came = new Map(RULES.permissions.map((one) => [one.id, one.came]));
  const draws = (fence) => added(contributes, "blocks").some(({ language }) => language === fence);
  const isChosen = (kind) => added(contributes, kind).some(({ root }) => root === "chosen");
  const waits = new Set(added(contributes, "bars").flatMap(({ when }) => Object.keys(when ?? {})));
  const icons = [
    icon,
    ...["bars", "views", "captures"].flatMap((kind) => added(contributes, kind).map((one) => one.icon)),
    ...added(contributes, "sheets").map(({ row }) => row?.icon),
    ...added(contributes, "trees").flatMap(({ sections = [] }) => sections.map((one) => one.icon)),
  ];
  const used = [
    ...permissions.map(({ id }) => [id, came.get(id)]),
    ...(added(contributes, "trees").length > 1 ? [["a second tree", "1.1"]] : []),
    ...(startsWhole(contributes) ? [["a create with no block", "1.1"]] : []),
    ...(added(contributes, "blocks").some(({ language }) => isOpen(language)) ? [["a block of a language that is nobody's", "1.1"]] : []),
    ...["filter", "folder", "mirror"].filter((one) => waits.has(one)).map((one) => [`an option that waits for a ${one}`, "1.1"]),
    ...(added(contributes, "bars").some(namesItsFolder) ? [["an option that names its folder", "1.1"]] : []),
    ...(icons.some(isDrawn) ? [["an icon of its own", "1.1"]] : []),
    ...["trees", "cards"].filter(isChosen).map((kind) => [`${kind} over the folders the person chooses`, "1.1"]),
    ...(added(contributes, "cards").some(({ root }) => root === "type") ? [["a card over a type of document", "1.1"]] : []),
    ...uses.flatMap((one) => (RULES.lent?.[one] && !draws(RULES.lent[one].draws) ? [[`${one} and draws none of its blocks`, RULES.lent[one].since]] : [])),
    ...[...calls].map((name) => [name, RULES.came?.[name]]),
  ];
  return used
    .filter(([, since]) => since && isOlder(api, since))
    .map(([what, since]) => `the plugin uses ${what}, which came with the API ${since}, and manifest.json asks for ${api}: say "api": "${since}.0" and "tisty": ">=${RULES.since[since]}"`);
}

/// The files that are a program for some system, by their ending or by how they begin. A script in text is none: Tisty runs nothing of a package.
const programsIn = (bytes, { endings, starts }) => {
  const begins = (one, { hex, zero_within: within }) => {
    const start = Buffer.from(hex, "hex");
    return one.subarray(0, start.length).equals(start) && (within === undefined || one.subarray(0, within).includes(0));
  };
  return [...bytes].filter(([name, one]) => endings.includes(name.split(".").slice(1).pop()?.toLowerCase()) || starts.some((start) => begins(one, start))).map(([name]) => name);
};

/// The programs it carries: refused in a plugin of the API that forbids them, and told ahead to one of an older API.
export function carried({ api }, bytes, programs = RULES.programs) {
  const names = programsIn(bytes, programs);
  if (isOlder(api, programs.since)) return { refused: [], warned: names.map((name) => `${name} is a program: Tisty refuses it in a plugin of the API ${programs.since} or later, so leave it out before you ask for one`) };
  return { refused: names.map((name) => `${name} is a program, and a plugin brings only what its page loads`), warned: [] };
}

export function read(built) {
  const refused = [];
  const names = filesIn(built);
  for (const name of names) {
    if (lstatSync(join(built, name)).isSymbolicLink()) refused.push(`${name} is a link, and a plugin carries only files`);
  }
  if (refused.length > 0) return { refused };
  const { limits } = RULES;
  const bytes = new Map(names.map((name) => [name, readFileSync(join(built, name))]));
  const total = [...bytes.values()].reduce((sum, one) => sum + one.length, 0);
  const weight = CLOSING + [...bytes].reduce((sum, [name, one]) => sum + zipped(name, one), 0);
  const said = JSON.parse(bytes.get("manifest.json").toString("utf8"));
  if (weight > limits.packed_bytes) refused.push(`the package weighs ${weight} bytes zipped, over the ${limits.packed_bytes} it may`);
  if (total > limits.total_bytes) refused.push(`the package holds ${total} bytes, over the ${limits.total_bytes} it may`);
  if (names.length > limits.files) refused.push(`the package has ${names.length} files, over the ${limits.files} it may`);
  for (const [name, one] of bytes) if (one.length > limits.file_bytes) refused.push(`${name} is over ${limits.file_bytes} bytes`);

  if (!FIRST.test(said.tisty)) refused.push(`manifest.json says "${said.tisty}" as its tisty, and it says only the first Tisty the plugin runs on, as ">=${Object.values(RULES.since)[0]}"`);

  const asks = new Set(said.permissions.map((one) => one.id));
  const known = new Map(RULES.permissions.map((one) => [one.id, one]));
  for (const id of asks) if (!known.has(id)) refused.push(`this version of Tisty offers no permission called "${id}"`);
  for (const { id, required } of said.permissions) {
    if (required && known.get(id)?.optional_only) refused.push(`${id} is one the person may always refuse: ask for it with "required": false`);
  }
  refused.push(...misfit(said), ...behind(said), ...carried(said, bytes).refused);
  const contributes = { commands: [], views: [], bars: [], blocks: [], settings: [], ...said.contributes };
  const entries = new Set([
    ...(contributes.commands.length > 0 || added(contributes, "captures").length > 0 || added(contributes, "trees").length > 0 || said.awake || asks.has("share.provider") || asks.has("clock.own") || asks.has("files.hear") || (asks.has("events.hear") && contributes.views.length === 0) ? [MAIN] : []),
    ...contributes.views.map((one) => one.entry),
    ...added(contributes, "sheets").map((one) => one.entry),
    ...added(contributes, "cards").map((one) => one.entry),
    ...added(contributes, "trees").flatMap((one) => (one.page ? [one.page] : [])),
    ...contributes.blocks.flatMap((one) => [one.entry, one.window, one.picture].filter(Boolean)),
  ]);
  for (const [id, kind] of Object.entries(ADDS)) {
    if (added(contributes, kind).length > 0 && !asks.has(id)) refused.push(`manifest.json contributes ${kind} and does not ask for ${id}`);
  }
  if (startsWhole(contributes) && !asks.has("ui.commands")) refused.push("manifest.json contributes a create with no block and does not ask for ui.commands");
  const hosts = said.permissions.filter((one) => one.id === "network.fetch").flatMap((one) => one.hosts ?? []);
  for (const { id, kind, host } of contributes.settings) {
    if (kind === "secret" && !hosts.includes(host)) refused.push(`setting ${id} keeps a secret for ${host ?? "no host"}, which is not among the hosts of network.fetch`);
  }
  for (const { language } of contributes.blocks) {
    if (language === "mermaid" || isOpen(language) || String(language).startsWith(`${said.id}:`)) continue;
    refused.push(`manifest.json draws the blocks "${language}", and a plugin draws those of its own id, a colon and a name, as "${said.id}:board", or of a language in lowercase that Tisty does not draw itself, as "csv"`);
  }
  for (const one of said.uses ?? []) {
    const fence = RULES.libraries[one];
    if (fence === undefined) refused.push(`Tisty brings no library called "${one}"`);
    else if (fence && !contributes.blocks.some(({ language }) => language === fence)) refused.push(`Tisty lends ${one} only to a plugin that draws its ${fence} blocks: carry your own copy, under bundles`);
  }
  for (const { kind } of added(contributes, "sheets")) {
    const id = kind.startsWith(`${said.id}/`) ? "ui.sheets" : "ui.sheets-others";
    if (!said.permissions.some((one) => one.id === id && one.kind === kind)) refused.push(`manifest.json shows ${kind} and does not ask for ${id} with that kind`);
  }
  for (const { id, root } of added(contributes, "cards")) {
    if (!said.permissions.some((one) => one.id === "docs.read" && one.folder === undefined && (one.root ?? root) === root)) refused.push(`card ${id} stands in a folder the plugin does not ask to read`);
  }
  for (const { id, page, opens = [] } of added(contributes, "trees")) {
    if (opens.length > 0 && !page) refused.push(`tree ${id} opens at something and has no page`);
  }
  if ((said.bundles ?? []).length > 0 !== asks.has("libraries.bundled")) {
    refused.push("bundles and libraries.bundled go together: manifest.json has one without the other");
  }
  const locales = localesIn(bytes, refused);
  refused.push(...unfindable("manifest.json", said), ...Object.entries(locales).flatMap(([tongue, one]) => unfindable(`locales/${tongue}.json`, one)));
  refused.push(...unstartable(contributes, bytes, limits));
  for (const entry of entries) if (!bytes.has(entry)) refused.push(`the package has no ${entry}, which Tisty opens`);
  if (refused.length > 0) return { refused };

  const ending = (name) => (name.includes(".") ? name.slice(name.lastIndexOf(".") + 1).toLowerCase() : "");
  const headers = (name) => ({ ...RULES.headers, "Content-Type": RULES.kinds[ending(name)] ?? RULES.kinds[""] });
  return {
    told: {
      id: said.id,
      version: said.version,
      license: said.license,
      weight,
      most: limits.packed_bytes,
      permissions: said.permissions.map(({ id, required }) => ({ id, required, class: known.get(id).class })),
      unsaid: unsaid(said.permissions, locales),
      contributes,
      entries: [...entries].sort(),
      headers: Object.fromEntries(names.filter((name) => name.split("/").every((one) => SERVED.test(one))).map((name) => [name, headers(name)])),
      methods: RULES.methods,
      also: RULES.also,
      may: RULES.may,
    },
  };
}
