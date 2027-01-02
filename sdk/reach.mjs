import { posix } from "node:path";

const SCRIPT = /<script\b[^>]*?\ssrc\s*=\s*["']?([^"'\s>]+)/gi;
const IMPORT = /(?<![.\w$"'`])(?:import|export)\s*(?:[\w$*{},\s]*?\bfrom\s*)?(["'])([^"'\n]+)\1/g;
const LATER = /(?<![.\w$])import\s*\(|\bimportScripts\b|\bnew\s+(?:Shared)?Worker\b/;
// How a name is put together: from its beginning, from its end, or from words with a dot between.
const BEGUN = /(["'`])([a-z]+)\.[A-Za-z.]*(?:\1\s*(?:\+|\.concat\b)|\$\{)/g;
const ENDED = /(?:\}|\+\s*["'`])\.([A-Za-z]+)["'`]/g;
const BETWEEN = /\}\.\$\{|\+\s*(["'`])\.\1\s*\+|\.join\(\s*(["'`])\.\2/;

const isScript = (name) => /\.m?js$/.test(name);
const asks = (name, text) => [...(isScript(name) ? [] : [...text.matchAll(SCRIPT)].map((one) => one[1])), ...[...text.matchAll(IMPORT)].map((one) => one[2])];
const placed = (from, asked) => (/^\.{0,2}\//.test(asked) || !isScript(from) ? posix.normalize(posix.join(asked.startsWith("/") ? "" : posix.dirname(from), asked)).replace(/^\//, "") : null);

/// What each page of the package loads, shared scripts included, and whether that is all of it: a script it loads later, or a method whose name it puts together, may be anything.
export function reached(files, entries, methods) {
  const families = new Set(Object.keys(methods).map((one) => one.split(".")[0]));
  const ends = new Set(Object.keys(methods).map((one) => one.split(".").pop()));
  const isJoined = (code) => BETWEEN.test(code) || [...code.matchAll(BEGUN)].some((one) => families.has(one[2])) || [...code.matchAll(ENDED)].some((one) => ends.has(one[1]));
  const pages = entries.map((entry) => {
    const [names, left] = [new Set(), [entry]];
    let whole = true;
    while (left.length > 0) {
      const name = left.pop();
      if (names.has(name)) continue;
      if (!files.has(name)) whole = false;
      else {
        names.add(name);
        left.push(...asks(name, files.get(name)).map((one) => placed(name, one)));
      }
    }
    const codes = [...names].map((name) => files.get(name));
    const beside = [...files.keys()].filter((name) => isScript(name) && !names.has(name)).map((name) => posix.basename(name));
    const isOpen = (code) => LATER.test(code) || beside.some((one) => code.includes(one)) || isJoined(code);
    return { entry, names, codes, whole: whole && !codes.some(isOpen) };
  });
  const strays = [...files].filter(([name]) => !pages.some((one) => one.names.has(name))).map(([, code]) => code);
  return { pages, strays };
}
