import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { EntryForm } from "@/components/entry-form";
import { getTimeZone, requireUser } from "@/lib/dal";
import { dayLabel, isValidDayString, timeIn, todayIn } from "@/lib/dates";
import { frequentEntriesForSlot, getEntry, suggestItems } from "@/lib/queries";
import { getSlot, isMealSlotId } from "@/lib/slots";

export const dynamic = "force-dynamic";

export async function generateMetadata(
  props: PageProps<"/day/[date]/[slot]">,
): Promise<Metadata> {
  const { slot } = await props.params;
  return { title: isMealSlotId(slot) ? getSlot(slot).label : "Log a meal" };
}

export default async function SlotPage(props: PageProps<"/day/[date]/[slot]">) {
  const { date, slot: slotId } = await props.params;
  if (!isValidDayString(date) || !isMealSlotId(slotId)) notFound();

  const slot = getSlot(slotId);
  const [user, timeZone] = await Promise.all([requireUser(), getTimeZone()]);

  const [entry, suggestions, frequent] = await Promise.all([
    getEntry(user.id, date, slotId),
    suggestItems(user.id),
    frequentEntriesForSlot(user.id, slotId),
  ]);

  return (
    <div className="mx-auto w-full max-w-md px-4 pb-16 pt-4">
      <Link
        href={`/day/${date}`}
        className="text-xs text-ink-muted underline underline-offset-4 hover:text-ink"
      >
        ← {dayLabel(date, todayIn(timeZone))}
      </Link>

      <div className="mt-6 flex items-baseline gap-3">
        <span
          aria-hidden="true"
          className="size-3 shrink-0 rounded-full"
          style={{ backgroundColor: slot.tone }}
        />
        <h1 className="font-display text-3xl leading-none tracking-tight">
          {slot.label}
        </h1>
      </div>
      <p className="mt-1.5 pl-6 text-sm text-ink-faint">{slot.pt}</p>

      <EntryForm
        day={date}
        slot={slot.id}
        slotLabel={slot.label}
        defaultTime={slot.defaultTime}
        suggestions={suggestions}
        frequent={frequent}
        initial={
          entry && {
            time: timeIn(entry.eatenAt, timeZone),
            place: entry.place,
            placeName: entry.placeName,
            note: entry.note,
            items: entry.items,
          }
        }
      />
    </div>
  );
}
