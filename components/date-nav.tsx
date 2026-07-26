import Link from "next/link";

import { ChevronLeft, ChevronRight } from "@/components/icons";
import { addDays, dayLabel, type DayString } from "@/lib/dates";
import { dictionary, INTL_LOCALE, type Locale } from "@/lib/i18n";

export function DateNav({
  day,
  today,
  locale,
}: {
  day: DayString;
  today: DayString;
  locale: Locale;
}) {
  const t = dictionary(locale);
  const prev = addDays(day, -1);
  const next = addDays(day, 1);
  const isToday = day === today;
  // The diary can't be written ahead of time.
  const canGoForward = day < today;

  const arrowClass =
    "inline-flex size-9 items-center justify-center rounded-full border border-rule text-ink-muted transition-all duration-200 hover:border-ink-faint hover:text-ink active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

  const names = { today: t.today, yesterday: t.yesterday, tomorrow: t.tomorrow };

  return (
    <div className="flex items-center justify-between gap-3">
      <Link href={`/day/${prev}`} className={arrowClass} aria-label={t.previousDay}>
        <ChevronLeft />
      </Link>

      <div className="text-center">
        <h1 className="font-display text-3xl leading-tight tracking-tight">
          {dayLabel(day, today, names, INTL_LOCALE[locale])}
        </h1>
        <p className="tnum mt-0.5 text-xs text-ink-faint">{day}</p>
        {!isToday && (
          <Link
            href={`/day/${today}`}
            className="mt-1 inline-block text-xs text-ink-muted underline underline-offset-4 hover:text-ink"
          >
            {t.backToToday}
          </Link>
        )}
      </div>

      {canGoForward ? (
        <Link href={`/day/${next}`} className={arrowClass} aria-label={t.nextDay}>
          <ChevronRight />
        </Link>
      ) : (
        <span
          className={`${arrowClass} pointer-events-none opacity-30`}
          aria-hidden="true"
        >
          <ChevronRight />
        </span>
      )}
    </div>
  );
}
