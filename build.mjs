import { copyFileSync, existsSync, mkdirSync, readdirSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { build } from "vite";
import { noticesOf } from "./sdk/notices.mjs";

const here = longNamed(dirname(fileURLToPath(import.meta.url)));
const out = join(here, "package");

function longNamed(path) {
  try {
    const real = realpathSync.native(path);
    return real.startsWith("\\\\") ? path : real;
  } catch {
    return path;
  }
}

const pages = readdirSync(join(here, "src")).filter((name) => name.endsWith(".html"));

await build({
  root: join(here, "src"),
  base: "./",
  configFile: false,
  logLevel: "warn",
  plugins: [react(), tailwindcss()],
  build: {
    outDir: out,
    emptyOutDir: true,
    target: "es2022",
    modulePreload: false,
    assetsInlineLimit: 0,
    sourcemap: process.env.TISTY_MAPS ? "hidden" : false,
    rolldownOptions: {
      input: pages.map((name) => join(here, "src", name)),
      output: {
        entryFileNames: "[name].js",
        chunkFileNames: "[name].js",
        assetFileNames: "[name][extname]",
      },
    },
  },
});

const carried = [
  "manifest.json",
  "LICENSE",
  "ART.md",
  "README.md",
  ...["locales", "starts"].flatMap((folder) => readdirSync(join(here, folder)).map((name) => `${folder}/${name}`)),
];
for (const name of carried) {
  mkdirSync(dirname(join(out, name)), { recursive: true });
  copyFileSync(join(here, name), join(out, name));
}

writeFileSync(join(out, "NOTICES.txt"), noticesOf(here));

for (const page of pages) if (!existsSync(join(out, page))) throw new Error(`the build left no ${page}`);
