import assert from "node:assert/strict";
import { describe, test } from "node:test";
import type { Word } from "../../../src/ui/studio/words.ts";
import "./load.ts";

const { dictionaryOf, sayIn } = await import("../../../src/ui/studio/words.ts");

const said = (locale: string) => sayIn(dictionaryOf(locale))("classAbstract");

describe("the studio's words", () => {
  for (const [locale, language] of [
    ["en", "en"],
    ["es-CL", "es"],
    ["fr_CA", "fr"],
    ["EN-us", "en"],
    ["xx", "en"],
    ["xx-YY", "en"],
    ["", "en"],
  ]) {
    test(`are those of ${language} in ${JSON.stringify(locale)}`, () => {
      assert.deepEqual(dictionaryOf(locale), dictionaryOf(language));
    });
  }

  test("say each word in its language, and in English for one that has no words", () => {
    assert.equal(said("en"), "Abstract class");
    assert.equal(said("es"), "Clase abstracta");
    assert.equal(said("fr"), "Classe abstraite");
    assert.equal(said("xx"), said("en"));
    assert.deepEqual(Object.keys(dictionaryOf("es")), Object.keys(dictionaryOf("en")));
    assert.deepEqual(Object.keys(dictionaryOf("fr")), Object.keys(dictionaryOf("en")));
  });

  test("fill the name a word carries, as many times as it says it", () => {
    const words = Object.keys(dictionaryOf("en")) as Word[];
    const named = words.find((word) => dictionaryOf("en")[word].includes("{{name}}"));
    assert.ok(named);
    const saying = sayIn(dictionaryOf("en"));
    assert.ok(!saying(named, "$&").includes("{{name}}"));
    assert.ok(saying(named, "$&").includes("$&"));
    assert.ok(!saying(named).includes("{{name}}"));
  });
});
