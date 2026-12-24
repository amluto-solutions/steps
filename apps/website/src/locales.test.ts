import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { LANGUAGES } from "@amluto-steps/core";
import { describe, expect, it } from "vitest";

/**
 * The website's words in every language (19/12/2026; src/i18n.tsx): each language has every page's
 * file, with the same keys as English, and each text keeps English's {slots} and <tags>, which
 * the page fills with links, code and values. `-t "de "` checks one language.
 */
const LOCALES = join(import.meta.dirname, "locales");
const FILES = ["common", "home", "help", "it"];
const read = (code: string, file: string): Record<string, string> =>
  JSON.parse(readFileSync(join(LOCALES, code, `${file}.json`), "utf8")) as Record<string, string>;
const marks = (text: string) =>
  [...text.matchAll(/\{\w+\}|<\/?\w+>|<br\s*\/>/g)]
    .map((match) => match[0].replace(/\s/g, ""))
    .sort()
    .join(" ");

describe("the website's English", () => {
  it("has a file per page and nothing else", () => {
    expect(readdirSync(join(LOCALES, "en")).sort()).toEqual(
      FILES.map((file) => `${file}.json`).sort(),
    );
  });
  it("uses each key once across the pages", () => {
    const seen = new Map<string, string>();
    for (const file of FILES)
      for (const key of Object.keys(read("en", file))) {
        if (!key.startsWith("meta.")) expect(seen.get(key), key).toBeUndefined();
        seen.set(key, file);
      }
  });
});

for (const { code } of LANGUAGES.filter((item) => item.code !== "en")) {
  describe(`${code} `, () => {
    for (const file of FILES) {
      it(`${file}.json has every text, with English's slots and tags`, () => {
        const english = read("en", file);
        const words = read(code, file);
        expect(Object.keys(words).sort()).toEqual(Object.keys(english).sort());
        for (const [key, text] of Object.entries(english)) {
          expect(marks(words[key] ?? ""), `${code} ${key}`).toBe(marks(text));
          expect((words[key] ?? "").trim(), `${code} ${key}`).not.toBe("");
        }
      });
    }
  });
}
