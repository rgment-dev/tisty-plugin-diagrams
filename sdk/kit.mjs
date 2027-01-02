import { createHash } from "node:crypto";
import { lstatSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { filesIn, isOlder } from "./reading.mjs";

export const KIT = "kit.json";

const isFile = (path) => lstatSync(path).isFile();
// What a Mac leaves in each folder it opens, only as a file. Anything else hidden is told as one more.
const isFinders = (kit, name) => /(?:^|\/)\.DS_Store$/.test(name) && isFile(join(kit, name));
// Git may write the ends of the lines in another way on Windows.
export const printOf = (text) => createHash("sha256").update(text.replaceAll("\r\n", "\n")).digest("hex");

// A link has no print of Tisty's, whatever it leads to.
const printAt = (path) => (isFile(path) ? printOf(readFileSync(path, "utf8")) : "a link");

/// The print of each file of the kit but this list. What is about to be written stands in for what is there.
export const printsOf = (kit, written = {}) =>
  Object.fromEntries(
    [...new Set([...filesIn(kit), ...Object.keys(written)])]
      .filter((name) => name !== KIT && !isFinders(kit, name))
      .sort()
      .map((name) => [name, Object.hasOwn(written, name) ? printOf(written[name]) : printAt(join(kit, name))]),
  );

/// The print each file had when Tisty wrote it, or none where the list is not there to say.
export function leftIn(kit) {
  try {
    return JSON.parse(readFileSync(join(kit, KIT), "utf8")).files ?? {};
  } catch {
    return {};
  }
}

const saidIn = (path) => {
  try {
    return readFileSync(path, "utf8");
  } catch {
    return undefined;
  }
};
const readIn = (path) => {
  try {
    return JSON.parse(saidIn(path));
  } catch {
    return undefined;
  }
};

// What a plugin takes as tisty-api: it leads to the types of the API manifest.json asks for, since Tisty gives the plugin nothing later.
const LEADS = "api.d.ts";
export const leadTo = (types) => `// The types of the API manifest.json asks for: npm run check and npm run update lead here to them.
// SPDX-License-Identifier: MIT
export type * from "./${types}";
`;

function typesIn(kit) {
  if (!saidIn(join(kit, "types", "1.0.d.ts"))) return [];
  return readdirSync(join(kit, "types")).sort((one, other) => one.localeCompare(other, "en", { numeric: true })).map((name) => `types/${name}`);
}

/// The API the plugin of this sdk/ asks for.
export const askedBy = (kit) => readIn(join(kit, "..", "manifest.json"))?.api;

/// The types that go with an API: the last ones no later than it. A kit from before 1.1 has one file of them.
export const typesFor = (kit, api = "1.0") => typesIn(kit).findLast((one) => !isOlder(api, one.slice("types/".length))) ?? LEADS;

const isLead = (kit, print) => typesIn(kit).some((one) => printOf(leadTo(one)) === print);

/// Whether sdk/api.d.ts leads to the types of another API than the one the plugin asks for.
export function misled(kit, api = askedBy(kit)) {
  const print = printOf(saidIn(join(kit, LEADS)) ?? "");
  return isLead(kit, print) && print !== printOf(leadTo(typesFor(kit, api)));
}

/// Leads sdk/api.d.ts to the types of the API the plugin asks for.
export function lay(kit, api = askedBy(kit)) {
  const types = typesFor(kit, api);
  if (types !== LEADS) writeFileSync(join(kit, LEADS), leadTo(types));
}

/// The later API this sdk/ has and the plugin does not ask for, with how to ask for it.
export function offered(kit) {
  const [asked, { api, since } = {}] = [askedBy(kit), readIn(join(kit, "rules.json"))];
  if (!asked || !api || !isOlder(asked, api)) return undefined;
  return `manifest.json asks for the API ${asked}, so the plugin has the calls and the types of that one. ${api} is out: to use it, say "api": "${api}" and "tisty": ">=${since[api.split(".", 2).join(".")]}", and run npm run check`;
}

/// Whether the author wrote in a file of Tisty.
export const isEdited = (kit, name, now, left) => now !== left && !(name === LEADS && isLead(kit, now));

/// Which files of sdk/ are not as Tisty left them.
export function touched(kit) {
  const files = leftIn(kit);
  if (Object.keys(files).length === 0) return [`sdk/${KIT} is not there, or cannot be read`];
  const now = printsOf(kit);
  const names = [...new Set([...Object.keys(files), ...Object.keys(now)])].sort();
  return names
    .filter((name) => isEdited(kit, name, now[name], files[name]))
    .map((name) => `sdk/${name} ${now[name] === undefined ? "is missing" : files[name] === undefined ? "is not Tisty's" : "was changed"}`);
}
