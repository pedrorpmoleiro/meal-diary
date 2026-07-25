import Link from "next/link";
import type { Metadata } from "next";

import { Logo } from "@/components/logo";
import { TimeZoneSync } from "@/components/timezone-sync";
import { getTimeZone, requireUser } from "@/lib/dal";
import { daysEndingAt, todayIn, type DayString } from "@/lib/dates";
import { getFilledSlots } from "@/lib/queries";
import { MEAL_SLOTS } from "@/lib/slots";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Last 7 days" };

function weekdayOf(day: DayString): string {
  const [y, m, d] = day.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    weekday: "narrow",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

export default async function WeekPage() {
  const [user, timeZone] = await Promise.all([requireUser(), getTimeZone()]);
  const today = todayIn(timeZone);
  const days = daysEndingAt(today, 7);
  const filled = await getFilledSlots(user.id, days);

  return (
    <>
      <TimeZoneSync />

      <div className="mx-auto w-full max-w-md px-4 pb-16 pt-4">
        <header className="mb-8 flex items-center justify-between">
          <Link href="/" aria-label="Ceia">
            <Logo />
          </Link>
          <Link
            href={`/day/${today}`}
            className="text-xs text-ink-muted underline underline-offset-4 hover:text-ink"
          >
            Today
          </Link>
        </header>

        <h1 className="font-display text-3xl leading-tight tracking-tight">
          Last 7 days
        </h1>
        <p className="mt-1.5 text-sm text-ink-faint">
          Each column is a day; each dot a meal, from breakfast down to ceia.
        </p>

        <div className="mt-8 flex justify-between gap-2">
          {days.map((day) => {
            const slots = filled.get(day) ?? new Set();
            return (
              <Link
                key={day}
                href={`/day/${day}`}
                className={`flex flex-1 flex-col items-center gap-2 rounded-xl py-3 transition-colors hover:bg-ground-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  day === today ? "bg-ground-raised" : ""
                }`}
                aria-label={`${day}, ${slots.size} of ${MEAL_SLOTS.length} logged`}
              >
                <span className="text-xs text-ink-faint">{weekdayOf(day)}</span>
                <span className="tnum text-xs text-ink-muted">
                  {Number(day.slice(8))}
                </span>

                <span className="mt-1 flex flex-col gap-1.5">
                  {MEAL_SLOTS.map((slot) => (
                    <span
                      key={slot.id}
                      aria-hidden="true"
                      className="size-2 rounded-full border"
                      style={{
                        borderColor: slot.tone,
                        backgroundColor: slots.has(slot.id)
                          ? slot.tone
                          : "transparent",
                      }}
                    />
                  ))}
                </span>
              </Link>
            );
          })}
        </div>

        <ul className="mt-10 space-y-1.5">
          {MEAL_SLOTS.map((slot) => (
            <li
              key={slot.id}
              className="flex items-center gap-2 text-xs text-ink-faint"
            >
              <span
                aria-hidden="true"
                className="size-2 rounded-full"
                style={{ backgroundColor: slot.tone }}
              />
              {slot.label}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
