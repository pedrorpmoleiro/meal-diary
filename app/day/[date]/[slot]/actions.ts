"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getTimeZone, requireUser } from "@/lib/dal";
import { instantFrom, isValidDayString } from "@/lib/dates";
import { isValidTime, MAX_NOTE, parseItems, text } from "@/lib/entry-input";
import { dictionary } from "@/lib/i18n";
import { getLocale } from "@/lib/preferences";
import { deleteEntry, saveEntry } from "@/lib/queries";
import { isMealSlotId } from "@/lib/slots";

export type EntryFormState = { error: string } | undefined;

export async function saveEntryAction(
  _prev: EntryFormState,
  formData: FormData,
): Promise<EntryFormState> {
  // Server Actions are reachable by direct POST — never trust the caller.
  const user = await requireUser();
  const timeZone = await getTimeZone();
  const t = dictionary(await getLocale());

  const day = text(formData, "day");
  const slot = text(formData, "slot");
  if (!isValidDayString(day) || !isMealSlotId(slot)) {
    return { error: t.errSlotMissing };
  }

  const time = text(formData, "time");
  if (!isValidTime(time)) {
    return { error: t.errTime };
  }

  const parsed = parseItems(formData);
  if (!parsed.ok) return { error: parsed.error };
  if (parsed.value.length === 0) {
    return { error: t.errNoItems };
  }

  const place = text(formData, "place") === "out" ? "out" : "home";
  // The schema only allows a place name when eating out.
  const placeName = place === "out" ? text(formData, "place-name") || null : null;

  const note = text(formData, "note");
  if (note.length > MAX_NOTE) {
    return { error: t.errNoteLong };
  }

  await saveEntry(user.id, {
    day,
    slot,
    eatenAt: instantFrom(day, time, timeZone),
    place,
    placeName,
    note: note || null,
    items: parsed.value,
  });

  revalidatePath(`/day/${day}`);
  revalidatePath("/calendar", "layout");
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
  revalidatePath("/calendar", "layout");
  redirect(`/day/${day}`);
}
