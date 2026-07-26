import Link from "next/link";

import type { DayString } from "@/lib/dates";
import { timeIn } from "@/lib/dates";
import { dictionary, type Locale } from "@/lib/i18n";
import type { MealEntry } from "@/lib/queries";
import { slotLabel, slotSubLabel, type MealSlot } from "@/lib/slots";

function formatQuantity(quantity: number | null, unit: string | null): string {
  if (quantity === null && !unit) return "";
  // 1.00 → "1", 0.50 → "0.5"
  const amount = quantity === null ? "" : String(Number(quantity));
  return [amount, unit].filter(Boolean).join(" ");
}

/**
 * One station on the day's meridian. The dot carries the slot's place in the
 * day — gold at breakfast through to indigo at ceia — and is filled once the
 * slot has been logged.
 */
export function SlotCard({
  slot,
  entry,
  day,
  timeZone,
  locale,
  isLast,
  index,
}: {
  slot: MealSlot;
  entry: MealEntry | null;
  day: DayString;
  timeZone: string;
  locale: Locale;
  isLast: boolean;
  index: number;
}) {
  const t = dictionary(locale);
  const logged = entry !== null;
  const subLabel = slotSubLabel(slot, locale);

  return (
    <li
      className="rise relative flex gap-4 pb-1"
      style={{ animationDelay: `${index * 55}ms` }}
    >
      {/* The spine, drawn per-row so it stops cleanly at the last station. */}
      {!isLast && (
        <span
          aria-hidden="true"
          className="absolute left-[7px] top-5 bottom-0 w-px bg-rule"
        />
      )}

      <span
        aria-hidden="true"
        className="settle relative z-10 mt-[7px] size-[15px] shrink-0 rounded-full border-2 transition-colors duration-300"
        style={{
          borderColor: slot.tone,
          backgroundColor: logged ? slot.tone : "var(--ground)",
          animationDelay: `${index * 55 + 90}ms`,
        }}
      />

      <Link
        href={`/day/${day}/${slot.id}`}
        className="group -mx-3 flex-1 rounded-xl px-3 py-2 transition-all duration-200 hover:bg-ground-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <div className="flex items-baseline justify-between gap-3">
          <span className="font-display text-lg leading-none tracking-tight">
            {slotLabel(slot, locale)}
          </span>
          <span className="tnum shrink-0 text-xs text-ink-faint">
            {logged ? timeIn(entry.eatenAt, timeZone) : slot.defaultTime}
          </span>
        </div>

        {logged ? (
          <>
            <ul className="mt-2 space-y-1">
              {entry.items.map((item, i) => (
                <li
                  key={`${item.name}-${i}`}
                  className="flex items-baseline justify-between gap-3 text-sm"
                >
                  <span className={item.kind === "drink" ? "italic" : ""}>
                    {item.name}
                  </span>
                  <span className="tnum shrink-0 text-xs text-ink-muted">
                    {formatQuantity(item.quantity, item.unit)}
                  </span>
                </li>
              ))}
            </ul>

            {(entry.place === "out" || entry.note) && (
              <p className="mt-2 text-xs text-ink-muted">
                {entry.place === "out" && (
                  <span className="mr-2 rounded-full bg-accent-soft px-2 py-0.5 text-accent-ink">
                    {entry.placeName ?? t.eatingOut}
                  </span>
                )}
                {entry.note}
              </p>
            )}
          </>
        ) : (
          <p className="mt-1.5 text-sm text-ink-faint group-hover:text-ink-muted">
            {t.nothingLogged}
            {subLabel ? ` — ${subLabel}` : ""}
          </p>
        )}
      </Link>
    </li>
  );
}
