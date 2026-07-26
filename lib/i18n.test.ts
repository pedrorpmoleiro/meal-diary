import { describe, expect, test } from "bun:test";

import { dictionary, INTL_LOCALE, isLocale, LOCALES, LOCALE_NAMES } from "@/lib/i18n";

/**
 * TypeScript already guarantees `pt` has every key `en` does. These tests cover
 * what it cannot: a key that was added and then left as the English string, an
 * empty value, or a formatter that quietly drops its arguments.
 */

/**
 * Strings that are legitimately identical in both languages. Kept explicit and
 * narrow so a genuinely untranslated key cannot hide in here.
 */
const SHARED = new Set([
  "appName", // a proper noun
  "email", // the same word in Portuguese
  "item",
  "itemFallback",
]);

describe("locales", () => {
  test("every locale has a display name and an Intl tag", () => {
    for (const locale of LOCALES) {
      expect(LOCALE_NAMES[locale]).toBeTruthy();
      expect(INTL_LOCALE[locale]).toMatch(/^[a-z]{2}-[A-Z]{2}$/);
    }
  });

  test("isLocale rejects anything not offered", () => {
    expect(isLocale("en")).toBe(true);
    expect(isLocale("pt")).toBe(true);
    for (const bad of ["", "es", "en-GB", "PT", "../en"]) {
      expect(isLocale(bad)).toBe(false);
    }
  });
});

describe.each(LOCALES)("%s dictionary", (locale) => {
  const dict = dictionary(locale) as Record<string, unknown>;

  test("has no empty strings", () => {
    for (const [key, value] of Object.entries(dict)) {
      if (typeof value === "string") {
        expect(value.trim()).not.toBe("");
      }
    }
  });

  test("every formatter returns a non-empty string containing its arguments", () => {
    for (const [key, value] of Object.entries(dict)) {
      if (typeof value !== "function") continue;

      // Formatters here take either (n, total), (name), or (day, n, total).
      const result = (value as (...args: unknown[]) => string)(
        "SENTINEL",
        41,
        42,
      );
      expect(typeof result).toBe("string");
      expect(result.length).toBeGreaterThan(0);
      // The first argument must appear, otherwise it is being dropped.
      // Compared case-insensitively: saveMeal lowercases the slot name.
      expect(result.toLowerCase()).toContain("sentinel");
    }
  });
});

describe("Portuguese is actually translated", () => {
  const en = dictionary("en") as Record<string, unknown>;
  const pt = dictionary("pt") as Record<string, unknown>;

  test("no string key was left as the English text", () => {
    const untranslated = Object.keys(en).filter(
      (key) =>
        !SHARED.has(key) &&
        typeof en[key] === "string" &&
        en[key] === pt[key],
    );
    expect(untranslated).toEqual([]);
  });

  test("formatters produce different output in each language", () => {
    const differing = Object.keys(en).filter((key) => {
      if (typeof en[key] !== "function") return false;
      const call = (f: unknown) => (f as (...a: unknown[]) => string)("X", 1, 6);
      return call(en[key]) !== call(pt[key]);
    });
    // At least the counting formatters must read differently.
    expect(differing.length).toBeGreaterThan(0);
  });
});
