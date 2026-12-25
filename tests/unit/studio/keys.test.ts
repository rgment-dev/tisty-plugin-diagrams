import assert from "node:assert/strict";
import { describe, test } from "node:test";

type Held = { key: string; code: string; altKey: boolean; metaKey: boolean; ctrlKey: boolean };
const press = (held: Partial<Held>): Held => ({
  key: "z",
  code: "KeyZ",
  altKey: false,
  metaKey: false,
  ctrlKey: false,
  ...held,
});

const PRESSES = [
  press({}),
  press({ ctrlKey: true }),
  press({ metaKey: true }),
  press({ ctrlKey: true, metaKey: true }),
  press({ key: "я", ctrlKey: true }),
  press({ key: "я", metaKey: true }),
  press({ key: "Ω", metaKey: true, altKey: true }),
  press({ key: "ğ", ctrlKey: true }),
  press({ key: "S", code: "KeyS", ctrlKey: true }),
  press({ key: "ซ", code: "KeyS", metaKey: true }),
  press({ key: "Delete", code: "Delete" }),
];

const LETTERS = ["z", "z", "z", "z", "z", "z", "", "", "s", "s", ""];

const on = async (system: string, agent: string) => {
  Object.defineProperty(navigator, "userAgent", { configurable: true, get: () => agent });
  const keys = `../../../src/ui/studio/macKeys.ts?${system}`;
  return (await import(keys)) as typeof import("../../../src/ui/studio/macKeys.ts");
};

const windows = await on("windows", "Mozilla/5.0 (Windows NT 10.0; Win64; x64)");
const mac = await on("mac", "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)");

describe("the key that commands", () => {
  test("is Control or the Windows key on Windows", () => {
    assert.deepEqual(PRESSES.map(windows.modKey), [
      false,
      true,
      true,
      true,
      true,
      true,
      true,
      true,
      true,
      true,
      false,
    ]);
    assert.equal(windows.shortcut("S"), "Ctrl+S");
  });

  test("is Command alone on a Macintosh", () => {
    assert.deepEqual(PRESSES.map(mac.modKey), [
      false,
      false,
      true,
      true,
      false,
      true,
      true,
      false,
      false,
      true,
      false,
    ]);
    assert.equal(mac.shortcut("S"), "⌘S");
  });

  test("goes with the letter pressed, whatever the alphabet of the keyboard", () => {
    assert.deepEqual(PRESSES.map(windows.letterOf), LETTERS);
    assert.deepEqual(PRESSES.map(mac.letterOf), LETTERS);
  });
});
