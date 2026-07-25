"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getTimeZone, requireUser } from "@/lib/dal";
import { instantFrom, isValidDayString } from "@/lib/dates";
import { deleteEntry, saveEntry, type ItemKind, type MealItem } from "@/lib/queries";
import { isMealSlotId } from "@/lib/slots";

export type EntryFormState = { error: string } | undefined;

const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;
const MAX_ITEMS = 40;

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

/**
 * Item rows arrive as parallel arrays from the repeating fieldset. Rows with a
 * blank name are dropped, so an empty trailing row is not an error.
 */
function readItems(formData: FormData): MealItem[] | { error: string } {
  const names = formData.getAll("item-name");
  const quantities = formData.getAll("item-quantity");
  const units = formData.getAll("item-unit");
  const kinds = formData.getAll("item-kind");

  const items: MealItem[] = [];

  for (const [i, rawName] of names.entries()) {
    const name = String(rawName).trim();
    if (!name) continue;
    if (name.length > 200) {
      return { error: `"${name.slice(0, 30)}…" is too long for an item name.` };
    }

    const rawQuantity = String(quantities[i] ?? "").trim();
    let quantity: number | null = null;
    if (rawQuantity) {
      quantity = Number(rawQuantity.replace(",", "."));
      if (!Number.isFinite(quantity) || quantity <= 0) {
        return { error: `"${rawQuantity}" isn't a quantity for ${name}.` };
      }
    }

    const kind: ItemKind = String(kinds[i]) === "drink" ? "drink" : "food";
    const unit = String(units[i] ?? "").trim();

    items.push({ name, quantity, unit: unit || null, kind });
  }

  if (items.length > MAX_ITEMS) {
    return { error: `That's more than ${MAX_ITEMS} items for one meal.` };
  }

  return items;
}

export async function saveEntryAction(
  _prev: EntryFormState,
  formData: FormData,
): Promise<EntryFormState> {
  // Server Actions are reachable by direct POST — never trust the caller.
  const user = await requireUser();
  const timeZone = await getTimeZone();

  const day = text(formData, "day");
  const slot = text(formData, "slot");
  if (!isValidDayString(day) || !isMealSlotId(slot)) {
    return { error: "That meal slot doesn't exist." };
  }

  const time = text(formData, "time");
  if (!TIME_RE.test(time)) {
    return { error: "Enter a time as HH:MM." };
  }

  const items = readItems(formData);
  if ("error" in items) return items;
  if (items.length === 0) {
    return { error: "Add at least one food or drink." };
  }

  const place = text(formData, "place") === "out" ? "out" : "home";
  // The schema only allows a place name when eating out.
  const placeName = place === "out" ? text(formData, "place-name") || null : null;
  const note = text(formData, "note") || null;

  await saveEntry(user.id, {
    day,
    slot,
    eatenAt: instantFrom(day, time, timeZone),
    place,
    placeName,
    note,
    items,
  });

  revalidatePath(`/day/${day}`);
  revalidatePath("/week");
  redirect(`/day/${day}`);
}

export async function deleteEntryAction(formData: FormData): Promise<void> {
  const user = await requireUser();

  const day = text(formData, "day");
  const slot = text(formData, "slot");
  if (!isValidDayString(day) || !isMealSlotId(slot)) return;

  // Ownership is enforced in the WHERE clause inside deleteEntry.
  await deleteEntry(user.id, day, slot);

  revalidatePath(`/day/${day}`);
  revalidatePath("/week");
  redirect(`/day/${day}`);
}
