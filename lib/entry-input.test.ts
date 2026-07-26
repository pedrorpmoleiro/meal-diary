import { describe, expect, test } from "bun:test";

import {
  applySuggestion,
  isValidTime,
  MAX_ITEMS,
  parseItems,
  text,
  type Suggestion,
} from "@/lib/entry-input";

/** Builds the parallel-array shape the repeating fieldset submits. */
function form(
  rows: { name: string; quantity?: string; unit?: string; kind?: string }[],
): FormData {
  const data = new FormData();
  for (const row of rows) {
    data.append("item-name", row.name);
    data.append("item-quantity", row.quantity ?? "");
    data.append("item-unit", row.unit ?? "");
    data.append("item-kind", row.kind ?? "food");
  }
  return data;
}

describe("isValidTime", () => {
  test("accepts 24-hour times", () => {
    for (const t of ["00:00", "08:00", "13:45", "23:59"]) {
      expect(isValidTime(t)).toBe(true);
    }
  });

  test("rejects anything else", () => {
    for (const t of ["24:00", "8:00", "13:60", "1345", "", "13:45:00"]) {
      expect(isValidTime(t)).toBe(false);
    }
  });
});

describe("text", () => {
  test("trims and tolerates missing fields", () => {
    const data = new FormData();
    data.set("note", "  hello  ");
    expect(text(data, "note")).toBe("hello");
    expect(text(data, "absent")).toBe("");
  });
});

describe("parseItems", () => {
  test("parses a full row", () => {
    const result = parseItems(form([{ name: "Galão", quantity: "250", unit: "ml", kind: "drink" }]));
    expect(result).toEqual({
      ok: true,
      value: [{ name: "Galão", quantity: 250, unit: "ml", kind: "drink" }],
    });
  });

  test("treats quantity and unit as optional", () => {
    const result = parseItems(form([{ name: "Coffee" }]));
    expect(result).toEqual({
      ok: true,
      value: [{ name: "Coffee", quantity: null, unit: null, kind: "food" }],
    });
  });

  test("drops blank rows so a trailing empty row is not an error", () => {
    const result = parseItems(form([{ name: "Toast" }, { name: "   " }, { name: "" }]));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value).toHaveLength(1);
  });

  test("trims names and units", () => {
    const result = parseItems(form([{ name: "  Toast  ", unit: "  slices  " }]));
    if (!result.ok) throw new Error(result.error);
    expect(result.value[0].name).toBe("Toast");
    expect(result.value[0].unit).toBe("slices");
  });

  test("accepts a comma as the decimal separator", () => {
    const result = parseItems(form([{ name: "Rice", quantity: "1,5" }]));
    if (!result.ok) throw new Error(result.error);
    expect(result.value[0].quantity).toBe(1.5);
  });

  test("rejects quantities that aren't positive numbers", () => {
    for (const quantity of ["abc", "0", "-1"]) {
      const result = parseItems(form([{ name: "Rice", quantity }]));
      expect(result.ok).toBe(false);
    }
  });

  test("defaults an unknown kind to food rather than failing", () => {
    const result = parseItems(form([{ name: "Toast", kind: "poison" }]));
    if (!result.ok) throw new Error(result.error);
    expect(result.value[0].kind).toBe("food");
  });

  test("rejects an over-long item name", () => {
    const result = parseItems(form([{ name: "x".repeat(201) }]));
    expect(result.ok).toBe(false);
  });

  test("caps the number of items", () => {
    const rows = Array.from({ length: MAX_ITEMS + 1 }, (_, i) => ({ name: `Item ${i}` }));
    expect(parseItems(form(rows)).ok).toBe(false);

    const atLimit = Array.from({ length: MAX_ITEMS }, (_, i) => ({ name: `Item ${i}` }));
    expect(parseItems(form(atLimit)).ok).toBe(true);
  });

  test("returns an empty list for an empty form", () => {
    expect(parseItems(new FormData())).toEqual({ ok: true, value: [] });
  });

  /**
   * Quantity used to be held in state as a number, so a half-typed "1." or a
   * Portuguese "1,5" coerced to NaN and rendered literally as "NaN". It is now
   * raw text, parsed here.
   */
  describe("half-typed and localised quantities", () => {
    test("accepts a trailing decimal separator", () => {
      for (const raw of ["1.", "1,"]) {
        const result = parseItems(form([{ name: "Rice", quantity: raw }]));
        if (!result.ok) throw new Error(`${raw} rejected: ${result.error}`);
        expect(result.value[0].quantity).toBe(1);
      }
    });

    test("accepts a leading decimal separator", () => {
      const result = parseItems(form([{ name: "Oil", quantity: ",5" }]));
      if (!result.ok) throw new Error(result.error);
      expect(result.value[0].quantity).toBe(0.5);
    });

    test("never produces NaN — invalid input is rejected, not stored", () => {
      for (const raw of ["abc", "1,5,5", "--1", "1e", "NaN", "Infinity"]) {
        const result = parseItems(form([{ name: "Rice", quantity: raw }]));
        if (result.ok) {
          // If it parsed at all, it must be a real positive number.
          const q = result.value[0].quantity;
          expect(q === null || (Number.isFinite(q) && q > 0)).toBe(true);
        } else {
          expect(result.ok).toBe(false);
        }
      }
    });
  });
});

/**
 * Regression tests for autocomplete overwriting a unit the user had already
 * typed: setting your own unit and then editing the item name silently
 * replaced it with the one used last time.
 */
describe("applySuggestion", () => {
  const suggestions: Suggestion[] = [
    { name: "Toast", unit: "slices", kind: "food" },
    { name: "Galão", unit: "ml", kind: "drink" },
  ];

  const row = (over: Partial<Parameters<typeof applySuggestion>[0]> = {}) => ({
    name: "",
    unit: "",
    kind: "food" as const,
    unitTouched: false,
    ...over,
  });

  test("adopts the unit and kind of a known item", () => {
    expect(applySuggestion(row(), "Toast", suggestions)).toEqual({
      name: "Toast",
      unit: "slices",
      kind: "food",
    });
  });

  test("adopts drink kind", () => {
    expect(applySuggestion(row(), "Galão", suggestions).kind).toBe("drink");
  });

  test("matches case-insensitively and ignores surrounding space", () => {
    expect(applySuggestion(row(), "  tOaSt ", suggestions).unit).toBe("slices");
  });

  test("does NOT overwrite a unit the user has edited", () => {
    const result = applySuggestion(
      row({ unit: "half a loaf", unitTouched: true }),
      "Toast",
      suggestions,
    );
    expect(result.unit).toBe("half a loaf");
    // The kind still updates — only the unit is protected.
    expect(result.kind).toBe("food");
  });

  test("leaves the row alone for an unknown item, keeping what was typed", () => {
    const result = applySuggestion(
      row({ unit: "bowl", kind: "food", unitTouched: true }),
      "Something new",
      suggestions,
    );
    expect(result).toEqual({ name: "Something new", unit: "bowl", kind: "food" });
  });

  test("always returns the name exactly as typed, untrimmed", () => {
    // Trimming mid-typing would fight the user; the parser trims on save.
    expect(applySuggestion(row(), "Toast ", suggestions).name).toBe("Toast ");
  });
});
