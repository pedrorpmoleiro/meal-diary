import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { ChevronLeft, ChevronRight, Home, Storefront } from "@/components/icons";
import { LegalLinks } from "@/components/legal-links";
import { Logo } from "@/components/logo";
import { TimeZoneSync } from "@/components/timezone-sync";
import { getTimeZone, requireUser } from "@/lib/dal";
import {
  addDays,
  addMonths,
  isValidDayString,
  isValidMonthString,
  monthGrid,
  monthOf,
  startOfWeek,
  todayIn,
} from "@/lib/dates";
import { dictionary, INTL_LOCALE, type Locale } from "@/lib/i18n";
import { getLocale } from "@/lib/preferences";
import { getRangeSummary } from "@/lib/queries";
import { MEAL_SLOTS } from "@/lib/slots";

export const dynamic = "force-dynamic";

export async function generateMetadata(
  props: PageProps<"/calendar/[month]">,
): Promise<Metadata> {
  const { month } = await props.params;
  return { title: isValidMonthString(month) ? month : "Calendar" };
}

function monthTitle(month: string, locale: Locale): string {
  const [y, m] = month.split("-").map(Number);
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  }).format(new Date(Date.UTC(y, m - 1, 1)));
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-xl border border-rule px-3 py-2.5">
      <p className="tnum font-display text-2xl leading-none">{value}</p>
      <p className="mt-1 text-[11px] uppercase tracking-wide text-ink-faint">
        {label}
      </p>
    </div>
  );
}

export default async function CalendarPage(
  props: PageProps<"/calendar/[month]">,
) {
  const { month } = await props.params;
  if (!isValidMonthString(month)) notFound();

  const search = await props.searchParams;
  const rawWeek = typeof search.week === "string" ? search.week : undefined;

  const [user, timeZone, locale] = await Promise.all([
    requireUser(),
    getTimeZone(),
    getLocale(),
  ]);
  const t = dictionary(locale);
  const today = todayIn(timeZone);

  // A selected week is stored as its Monday, and normalised so a hand-edited
  // URL cannot point at a partial week.
  const selectedWeek =
    rawWeek && isValidDayString(rawWeek) ? startOfWeek(rawWeek) : null;

  const grid = monthGrid(month);
  // Stats always cover the visible grid or the chosen week, never a range the
  // user cannot see — otherwise the numbers do not match the squares.
  const [from, to] = selectedWeek
    ? [selectedWeek, addDays(selectedWeek, 6)]
    : [grid[0][0], grid.at(-1)!.at(-1)!];

  const summary = await getRangeSummary(user.id, from, to);


  const weekdayFmt = new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    timeZone: "UTC",
    weekday: "short",
  });
  const headings = grid[0].map((d) => {
    const [y, m, dd] = d.split("-").map(Number);
    return weekdayFmt.format(new Date(Date.UTC(y, m - 1, dd)));
  });

  const navClass =
    "inline-flex size-9 items-center justify-center rounded-full border border-rule text-ink-muted transition-all duration-200 hover:border-ink-faint hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

  return (
    <>
      <TimeZoneSync />

      <div className="mx-auto w-full max-w-md px-4 pb-16 pt-4">
        <header className="fade mb-8 flex items-center justify-between">
          <Link href="/" aria-label={t.appName}>
            <Logo />
          </Link>
          <Link
            href={`/day/${today}`}
            className="text-xs text-ink-muted underline underline-offset-4 hover:text-ink"
          >
            {t.today}
          </Link>
        </header>

        <div className="flex items-center justify-between gap-3">
          <Link
            href={`/calendar/${addMonths(month, -1)}`}
            className={navClass}
            aria-label={t.previousMonth}
          >
            <ChevronLeft />
          </Link>
          <h1 className="font-display text-2xl leading-none tracking-tight first-letter:uppercase">
            {monthTitle(month, locale)}
          </h1>
          {month < monthOf(today) ? (
            <Link
              href={`/calendar/${addMonths(month, 1)}`}
              className={navClass}
              aria-label={t.nextMonth}
            >
              <ChevronRight />
            </Link>
          ) : (
            <span className={`${navClass} pointer-events-none opacity-30`} aria-hidden="true">
              <ChevronRight />
            </span>
          )}
        </div>

        <p className="mt-3 text-center text-xs text-ink-faint">{t.calendarIntro}</p>

        {/* Weekday headings */}
        <div className="mt-6 grid grid-cols-[2.2rem_repeat(7,1fr)] gap-1 text-center">
          <span />
          {headings.map((h, i) => (
            <span key={i} className="text-[10px] uppercase tracking-wide text-ink-faint">
              {h}
            </span>
          ))}
        </div>

        {/* One row per week, with the week itself selectable on the left. */}
        <div className="mt-1 space-y-1">
          {grid.map((week) => {
            const weekStart = week[0];
            const isSelected = selectedWeek === weekStart;

            return (
              <div
                key={weekStart}
                className="rise grid grid-cols-[2.2rem_repeat(7,1fr)] items-stretch gap-1"
              >
                <Link
                  href={
                    isSelected
                      ? `/calendar/${month}`
                      : `/calendar/${month}?week=${weekStart}`
                  }
                  aria-label={
                    isSelected ? t.clearSelection : t.weekOf(weekStart)
                  }
                  aria-pressed={isSelected}
                  className={`flex items-center justify-center rounded-lg text-[10px] transition-all duration-200 ${
                    isSelected
                      ? "bg-ink text-ground"
                      : "text-ink-faint hover:bg-ground-raised hover:text-ink"
                  }`}
                >
                  {/* ISO-ish week marker: the Monday's day number. */}
                  {Number(weekStart.slice(8))}
                </Link>

                {week.map((d) => {
                  const outsideMonth = !d.startsWith(month);
                  const isFuture = d > today;
                  const count = summary.byDay.get(d)?.size ?? 0;
                  const isToday = d === today;

                  const cell = (
                    <>
                      <span className="tnum text-xs">{Number(d.slice(8))}</span>
                      <span
                        aria-hidden="true"
                        className="mt-1 block h-1 w-full max-w-6 overflow-hidden rounded-full bg-rule"
                      >
                        <span
                          className="block h-full rounded-full bg-accent transition-[width] duration-500 ease-out"
                          style={{ width: `${(count / MEAL_SLOTS.length) * 100}%` }}
                        />
                      </span>
                    </>
                  );

                  const base =
                    "flex flex-col items-center justify-center rounded-lg py-2 transition-all duration-200";

                  if (isFuture) {
                    return (
                      <span
                        key={d}
                        className={`${base} text-ink-faint opacity-30`}
                        aria-hidden="true"
                      >
                        {cell}
                      </span>
                    );
                  }

                  return (
                    <Link
                      key={d}
                      href={`/day/${d}`}
                      aria-label={t.weekDayLabel(d, count, MEAL_SLOTS.length)}
                      aria-current={isToday ? "date" : undefined}
                      className={`${base} hover:-translate-y-0.5 hover:bg-ground-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                        outsideMonth ? "text-ink-faint" : "text-ink"
                      } ${isToday ? "ring-1 ring-accent" : ""}`}
                    >
                      {cell}
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* Stats for whatever is in scope */}
        <section className="fade mt-8">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-display text-lg leading-none tracking-tight">
              {selectedWeek ? t.selectedWeek : t.wholeMonth}
            </h2>
            {selectedWeek && (
              <Link
                href={`/calendar/${month}`}
                className="text-xs text-ink-muted underline underline-offset-4 hover:text-ink"
              >
                {t.clearSelection}
              </Link>
            )}
          </div>

          {summary.mealsLogged === 0 ? (
            <p className="mt-3 text-sm text-ink-faint">{t.statNothingYet}</p>
          ) : (
            <>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Stat
                  value={`${summary.mealsLogged}`}
                  label={t.statMealsLogged}
                />
                <Stat value={`${summary.daysLogged}`} label={t.statDaysLogged} />
              </div>

              <div className="mt-2 grid grid-cols-2 gap-2">
                <div className="flex items-center gap-2 rounded-xl border border-rule px-3 py-2.5">
                  <Storefront className="size-4 shrink-0 text-accent-ink" />
                  <div>
                    <p className="tnum font-display text-xl leading-none">
                      {summary.ateOut}
                    </p>
                    <p className="mt-0.5 text-[11px] uppercase tracking-wide text-ink-faint">
                      {t.statAteOut}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-rule px-3 py-2.5">
                  <Home className="size-4 shrink-0 text-ink-muted" />
                  <div>
                    <p className="tnum font-display text-xl leading-none">
                      {summary.atHome}
                    </p>
                    <p className="mt-0.5 text-[11px] uppercase tracking-wide text-ink-faint">
                      {t.statAtHome}
                    </p>
                  </div>
                </div>
              </div>

              {summary.topItems.length > 0 && (
                <div className="mt-4">
                  <h3 className="text-[11px] uppercase tracking-widest text-ink-faint">
                    {t.statMostLogged}
                  </h3>
                  <ul className="mt-2 space-y-1">
                    {summary.topItems.map((item) => (
                      <li
                        key={item.name}
                        className="flex items-baseline justify-between gap-3 text-sm"
                      >
                        <span>{item.name}</span>
                        <span className="tnum text-xs text-ink-muted">
                          {t.statTimes(item.count)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

            </>
          )}
        </section>

        <LegalLinks locale={locale} className="mt-10" />
      </div>
    </>
  );
}

