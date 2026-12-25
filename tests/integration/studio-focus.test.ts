import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, type TestContext, test } from "node:test";
import { diagramWindow } from "../diagrams.ts";

const css = (name: string) =>
  readFileSync(join(import.meta.dirname, "..", "..", name), "utf8").replace(
    /\/\*[\s\S]*?\*\//g,
    "",
  );

const ringOf = (name: string) => {
  const rule = /(?:^|\n)((?::where\()?:focus-visible[^{}]*)\{([^}]*)\}/.exec(css(name));
  return { reaches: rule?.[1].trim() ?? "", wears: rule?.[2] ?? "" };
};

const reached = async (t: TestContext, reaches: string, htmls: string[]) => {
  const { frame } = await diagramWindow(t);
  return frame.evaluate(
    ([selector, all]) =>
      (all as string[]).map((html) => {
        const room = document.createElement("div");
        room.innerHTML = html;
        return room.firstElementChild?.matches(selector as string) ?? false;
      }),
    [reaches.replace(":focus-visible", "*"), htmls],
  );
};

describe("the ring of what the keyboard reaches in the frames of Diagrams", () => {
  for (const name of ["src/window.css", "sdk/look.css"]) {
    test(`is the accent's, out of any layer, in ${name}`, async (t) => {
      const { reaches, wears } = ringOf(name);
      assert.match(wears, /outline: 2px solid var\(--tisty-accent\b/);
      assert.deepEqual(await reached(t, reaches, ["<button>a</button>"]), [true]);
    });
  }

  test("is on a box to tick and a list, and not on a field that shows the accent on its edge", async (t) => {
    const { reaches } = ringOf("src/window.css");
    const fields = [
      '<input type="checkbox">',
      "<select></select>",
      "<textarea></textarea>",
      "<input>",
    ];
    assert.deepEqual(await reached(t, reaches, fields), [true, true, false, false]);
  });

  test("is not on the options of a menu, which mark the one the person is at", () => {
    assert.match(css("src/ui/menu.css"), /\.menu button:focus \{\s*outline: none;/);
  });
});
