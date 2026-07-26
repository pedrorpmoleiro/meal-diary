/**
 * Diary dates are *the user's local* dates, so "today" cannot be derived from
 * the server clock. The user's IANA zone is carried in a `tz` cookie written
 * by components/timezone-sync.tsx on first load; everything here takes the
 * zone explicitly and falls back to UTC.
 */

/** A calendar day in `YYYY-MM-DD`. Not a timestamp — no zone attached. */
export type DayString = string;

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidDayString(value: string): value is DayString {
  if (!DAY_RE.test(value)) return false;
  // Rejects 2026-02-31 and friends, which the regex alone lets through.
  const [y, m, d] = value.split("-").map(Number);
  const probe = new Date(Date.UTC(y, m - 1, d));
  return (
    probe.getUTCFullYear() === y &&
    probe.getUTCMonth() === m - 1 &&
    probe.getUTCDate() === d
  );
}

/** Today's calendar date in the given zone. */
export function todayIn(timeZone: string): DayString {
  return formatDayIn(new Date(), timeZone);
}

export function formatDayIn(instant: Date, timeZone: string): DayString {
  // `en-CA` renders as YYYY-MM-DD, which is what we want to store.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(instant);
}

/** Shift a day string by whole days. Safe across DST because it never leaves UTC. */
export function addDays(day: DayString, delta: number): DayString {
  const [y, m, d] = day.split("-").map(Number);
  const probe = new Date(Date.UTC(y, m - 1, d));
  probe.setUTCDate(probe.getUTCDate() + delta);
  return probe.toISOString().slice(0, 10);
}

/** A calendar month as `YYYY-MM`. */
export type MonthString = string;

function utc(day: DayString): Date {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

/**
 * The Monday of the week containing `day`. Monday-first suits both en-GB and
 * pt-PT; a US-facing build would want Sunday.
 */
export function startOfWeek(day: DayString): DayString {
  const probe = utc(day);
  // getUTCDay: 0 = Sunday, so Sunday counts as 6 days after Monday.
  const offset = (probe.getUTCDay() + 6) % 7;
  return addDays(day, -offset);
}

/** The seven days of the week containing `day`, Monday first. */
export function weekOf(day: DayString): DayString[] {
  const monday = startOfWeek(day);
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

export function monthOf(day: DayString): MonthString {
  return day.slice(0, 7);
}

export function isValidMonthString(value: string): value is MonthString {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
}

export function addMonths(month: MonthString, delta: number): MonthString {
  const [y, m] = month.split("-").map(Number);
  const probe = new Date(Date.UTC(y, m - 1 + delta, 1));
  return probe.toISOString().slice(0, 7);
}

export function firstDayOfMonth(month: MonthString): DayString {
  return `${month}-01`;
}

export function lastDayOfMonth(month: MonthString): DayString {
  const [y, m] = month.split("-").map(Number);
  // Day 0 of the next month is the last day of this one.
  return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
}

/**
 * The month laid out as whole Monday-first weeks, including the days from
 * neighbouring months needed to square off the grid.
 */
export function monthGrid(month: MonthString): DayString[][] {
  const start = startOfWeek(firstDayOfMonth(month));
  const end = lastDayOfMonth(month);

  const weeks: DayString[][] = [];
  let cursor = start;
  do {
    const week = Array.from({ length: 7 }, (_, i) => addDays(cursor, i));
    weeks.push(week);
    cursor = addDays(cursor, 7);
  } while (cursor <= end);

  return weeks;
}

/** The `count` days ending at `day`, oldest first. */
export function daysEndingAt(day: DayString, count: number): DayString[] {
  return Array.from({ length: count }, (_, i) => addDays(day, i - (count - 1)));
}

/**
 * Combine a diary date and a wall-clock `HH:mm` into a real instant in the
 * user's zone. Done by probing the zone's offset at that moment rather than
 * pulling in a date library.
 */
export function instantFrom(
  day: DayString,
  time: string,
  timeZone: string,
): Date {
  const [hh, mm] = time.split(":").map(Number);
  const [y, m, d] = day.split("-").map(Number);

  // Start by assuming the wall time is UTC, then correct by the zone's offset
  // at that approximate instant.
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  const offset = zoneOffsetMs(new Date(guess), timeZone);
  // Re-probe once: handles the case where the first guess landed on the other
  // side of a DST transition.
  const corrected = guess - offset;
  const offset2 = zoneOffsetMs(new Date(corrected), timeZone);
  return new Date(guess - offset2);
}

function zoneOffsetMs(instant: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour12: false,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(instant);

  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);

  const asUtc = Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour") % 24,
    get("minute"),
    get("second"),
  );
  return asUtc - instant.getTime();
}

/** `HH:mm` for a timestamp, in the user's zone — for pre-filling time inputs. */
export function timeIn(instant: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(instant);
}

/** "Today", "Yesterday", or "Thu 12 Jun" — the date-nav heading. */
export function dayLabel(
  day: DayString,
  today: DayString,
  names: { today: string; yesterday: string; tomorrow: string } = {
    today: "Today",
    yesterday: "Yesterday",
    tomorrow: "Tomorrow",
  },
  intlLocale = "en-GB",
): string {
  if (day === today) return names.today;
  if (day === addDays(today, -1)) return names.yesterday;
  if (day === addDays(today, 1)) return names.tomorrow;

  const [y, m, d] = day.split("-").map(Number);
  const probe = new Date(Date.UTC(y, m - 1, d));
  const sameYear = String(y) === today.slice(0, 4);
  return new Intl.DateTimeFormat(intlLocale, {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
    ...(sameYear ? {} : { year: "numeric" }),
  }).format(probe);
}
