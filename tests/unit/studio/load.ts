import { existsSync, readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath } from "node:url";
import DOMPurify from "dompurify";
import mermaidLibrary from "mermaid";
import { transformSync } from "rolldown/utils";

registerHooks({
  resolve(asked, context, next) {
    const from = context.parentURL;
    if (!from?.includes("/src/") || !asked.startsWith(".") || /\.(tsx?|json)$/.test(asked)) {
      return next(asked, context);
    }
    return next(`${asked}${existsSync(new URL(`${asked}.ts`, from)) ? ".ts" : ".tsx"}`, context);
  },
  load(url, context, next) {
    if (!url.includes("/src/") || !/\.(tsx?|json)$/.test(url)) return next(url, context);
    const path = fileURLToPath(url);
    const written = readFileSync(path, "utf8");
    return {
      format: "module",
      shortCircuit: true,
      source: url.endsWith(".json")
        ? `export default ${written}`
        : transformSync(path, written).code,
    };
  },
});

Object.assign(DOMPurify, {
  addHook: () => {},
  removeAllHooks: () => {},
  sanitize: (said: string) => said,
});

export const mermaid = mermaidLibrary;
