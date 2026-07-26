import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { EntryForm } from "@/components/entry-form";
import { ArrowLeft } from "@/components/icons";
import { getTimeZone, requireUser } from "@/lib/dal";
import { dayLabel, isValidDayString, timeIn, todayIn } from "@/lib/dates";
import { dictionary, INTL_LOCALE } from "@/lib/i18n";
import { getLocale } from "@/lib/preferences";
import { frequentEntriesForSlot, getEntry, suggestItems } from "@/lib/queries";
import { getSlot, isMealSlotId, slotLabel, slotSubLabel } from "@/lib/slots";

export const dynamic = "force-dynamic";

export async function generateMetadata(
  props: PageProps<"/day/[date]/[slot]">,
): Promise<Metadata> {
  const { slot } = await props.params;
  if (!isMealSlotId(slot)) return { title: "Log a meal" };
  return { title: slotLabel(getSlot(slot), await getLocale()) };
}

export default async function SlotPage(props: PageProps<"/day/[date]/[slot]">) {
  const { date, slot: slotId } = await props.params;
  if (!isValidDayString(date) || !isMealSlotId(slotId)) notFound();

  const slot = getSlot(slotId);
  const [user, timeZone, locale] = await Promise.all([
    requireUser(),
    getTimeZone(),
    getLocale(),
  ]);
  const t = dictionary(locale);

  const [entry, suggestions, frequent] = await Promise.all([
    getEntry(user.id, date, slotId),
    suggestItems(user.id),
    frequentEntriesForSlot(user.id, slotId),
  ]);

  const subLabel = slotSubLabel(slot, locale);
  const names = { today: t.today, yesterday: t.yesterday, tomorrow: t.tomorrow };

  return (
    <div className="mx-auto w-full max-w-md px-4 pb-16 pt-4">
      <Link
        href={`/day/${date}`}
        className="fade inline-flex items-center gap-1.5 text-xs text-ink-muted transition-colors hover:text-ink"
      >
        <ArrowLeft className="size-3.5" />
        {dayLabel(date, todayIn(timeZone), names, INTL_LOCALE[locale])}
      </Link>

      <div className="rise mt-6 flex items-baseline gap-3">
        <span
          aria-hidden="true"
          className="size-3 shrink-0 rounded-full"
          style={{ backgroundColor: slot.tone }}
        />
        <h1 className="font-display text-3xl leading-none tracking-tight">
          {slotLabel(slot, locale)}
        </h1>
      </div>
      {subLabel && <p className="mt-1.5 pl-6 text-sm text-ink-faint">{subLabel}</p>}

      <EntryForm
        day={date}
        slot={slot.id}
        slotLabel={slotLabel(slot, locale)}
        defaultTime={slot.defaultTime}
        locale={locale}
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
