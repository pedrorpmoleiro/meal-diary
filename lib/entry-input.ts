/**
 * Parsing and validation for the meal editor form.
 *
 * Kept out of the `"use server"` action module so it can be unit-tested and so
 * the action file exports nothing but server functions (a file-level
 * `"use server"` requires every export to be async).
 */
import type { ItemKind, MealItem } from "@/lib/queries";

export const MAX_ITEMS = 40;
export const MAX_ITEM_NAME = 200;
export const MAX_NOTE = 2000;

const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function isValidTime(value: string): boolean {
  return TIME_RE.test(value);
}

export type ParseResult<T> = { ok: true; value: T } | { ok: false; error: string };

/** Trimmed string value for a form field, or "" when absent. */
export function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

/**
 * Item rows arrive as parallel arrays from the repeating fieldset. Rows with a
 * blank name are dropped, so an empty trailing row is not an error.
 */
export function parseItems(formData: FormData): ParseResult<MealItem[]> {
  const names = formData.getAll("item-name");
  const quantities = formData.getAll("item-quantity");
  const units = formData.getAll("item-unit");
  const kinds = formData.getAll("item-kind");

  const items: MealItem[] = [];

  for (const [i, rawName] of names.entries()) {
    const name = String(rawName).trim();
    if (!name) continue;

    if (name.length > MAX_ITEM_NAME) {
      return {
        ok: false,
        error: `"${name.slice(0, 30)}…" is too long for an item name.`,
      };
    }

    const rawQuantity = String(quantities[i] ?? "").trim();
    let quantity: number | null = null;
    if (rawQuantity) {
      // Accept "1,5" as well as "1.5" — a comma is the decimal separator in pt-PT.
      const normalised = rawQuantity.replace(",", ".");
      quantity = Number(normalised);
      if (!Number.isFinite(quantity) || quantity <= 0) {
        return { ok: false, error: `"${rawQuantity}" isn't a quantity for ${name}.` };
      }
    }

    const kind: ItemKind = String(kinds[i]) === "drink" ? "drink" : "food";
    const unit = String(units[i] ?? "").trim();

    items.push({ name, quantity, unit: unit || null, kind });
  }

  if (items.length > MAX_ITEMS) {
    return { ok: false, error: `That's more than ${MAX_ITEMS} items for one meal.` };
  }

  return { ok: true, value: items };
}
