import Link from "next/link";

import { type DayString, weekOf } from "@/lib/dates";
import { INTL_LOCALE, type Locale } from "@/lib/i18n";
import { MEAL_SLOTS } from "@/lib/slots";

/**
 * The seven days of the week you are looking at, so picking Tuesday is one tap
 * instead of five presses of the back arrow.
 *
 * The bar under each day shows how full it is. It is a bar and not six dots
 * because at this size six dots become noise, and the meridian below already
 * says which meals in detail.
 */
export function WeekStrip({
  day,
  today,
  locale,
  filled,
}: {
  day: DayString;
  today: DayString;
  locale: Locale;
  filled: Map<DayString, Set<string>>;
}) {
  const days = weekOf(day);

  const weekday = new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    timeZone: "UTC",
    weekday: "narrow",
  });

  return (
    <nav className="fade flex gap-1" aria-label={locale === "pt" ? "Semana" : "Week"}>
      {days.map((d) => {
        const isFuture = d > today;
        const isCurrent = d === day;
        const count = filled.get(d)?.size ?? 0;
        const ratio = count / MEAL_SLOTS.length;

        const [y, m, dd] = d.split("-").map(Number);
        const label = weekday.format(new Date(Date.UTC(y, m - 1, dd)));

        const inner = (
          <>
            <span className="text-[10px] uppercase tracking-wide">{label}</span>
            <span className="tnum mt-0.5 text-sm">{dd}</span>
            {/* Fullness bar: a track that fills left to right. */}
            <span
              aria-hidden="true"
              className="mt-1.5 block h-0.5 w-5 overflow-hidden rounded-full bg-rule"
            >
              <span
                className="block h-full rounded-full bg-accent transition-[width] duration-500 ease-out"
                style={{ width: `${ratio * 100}%` }}
              />
            </span>
          </>
        );

        const base =
          "flex flex-1 flex-col items-center rounded-xl py-2 transition-all duration-200";

        if (isFuture) {
          return (
            <span
              key={d}
              className={`${base} cursor-default text-ink-faint opacity-40`}
              aria-disabled="true"
            >
              {inner}
            </span>
          );
        }

        return (
          <Link
            key={d}
            href={`/day/${d}`}
            aria-current={isCurrent ? "date" : undefined}
            className={`${base} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              isCurrent
                ? "bg-ink text-ground"
                : "text-ink-muted hover:-translate-y-0.5 hover:bg-ground-raised hover:text-ink"
            }`}
          >
            {inner}
          </Link>
        );
      })}
    </nav>
  );
}
