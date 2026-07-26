import { describe, expect, test } from "bun:test";

import {
  addDays,
  addMonths,
  dayLabel,
  daysEndingAt,
  formatDayIn,
  instantFrom,
  isValidDayString,
  isValidMonthString,
  lastDayOfMonth,
  monthGrid,
  monthOf,
  startOfWeek,
  timeIn,
  todayIn,
  weekOf,
} from "@/lib/dates";

describe("isValidDayString", () => {
  test("accepts real dates", () => {
    expect(isValidDayString("2026-07-25")).toBe(true);
    expect(isValidDayString("2024-02-29")).toBe(true); // leap year
  });

  test("rejects malformed input", () => {
    for (const bad of ["", "2026-7-25", "25-07-2026", "not-a-date", "2026-07-25T10:00"]) {
      expect(isValidDayString(bad)).toBe(false);
    }
  });

  test("rejects dates that look valid but aren't", () => {
    // The regex alone would let these through; the round-trip check catches them.
    expect(isValidDayString("2026-02-31")).toBe(false);
    expect(isValidDayString("2025-02-29")).toBe(false); // not a leap year
    expect(isValidDayString("2026-13-01")).toBe(false);
  });
});

describe("addDays", () => {
  test("crosses month and year boundaries", () => {
    expect(addDays("2026-07-25", 1)).toBe("2026-07-26");
    expect(addDays("2026-07-31", 1)).toBe("2026-08-01");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-01-01", -1)).toBe("2025-12-31");
  });

  test("handles leap days", () => {
    expect(addDays("2024-02-28", 1)).toBe("2024-02-29");
    expect(addDays("2025-02-28", 1)).toBe("2025-03-01");
  });

  test("is stable across a DST transition", () => {
    // Lisbon springs forward on 2026-03-29. Day arithmetic must not lose a day.
    expect(addDays("2026-03-28", 1)).toBe("2026-03-29");
    expect(addDays("2026-03-29", 1)).toBe("2026-03-30");
  });
});

describe("daysEndingAt", () => {
  test("returns the window oldest-first, ending on the given day", () => {
    expect(daysEndingAt("2026-07-25", 7)).toEqual([
      "2026-07-19",
      "2026-07-20",
      "2026-07-21",
      "2026-07-22",
      "2026-07-23",
      "2026-07-24",
      "2026-07-25",
    ]);
  });
});

describe("formatDayIn / todayIn", () => {
  test("resolves the local date, not the UTC one", () => {
    // 23:30 UTC is already the next day in Lisbon summer time (UTC+1),
    // and still the previous day in Honolulu (UTC-10).
    const instant = new Date("2026-07-25T23:30:00Z");
    expect(formatDayIn(instant, "Europe/Lisbon")).toBe("2026-07-26");
    expect(formatDayIn(instant, "UTC")).toBe("2026-07-25");
    expect(formatDayIn(instant, "Pacific/Honolulu")).toBe("2026-07-25");
  });

  test("todayIn returns a well-formed day string", () => {
    expect(isValidDayString(todayIn("Europe/Lisbon"))).toBe(true);
  });
});

describe("instantFrom", () => {
  test("applies the zone's standard offset", () => {
    // Lisbon in January is WET (UTC+0).
    expect(instantFrom("2026-01-15", "13:00", "Europe/Lisbon").toISOString()).toBe(
      "2026-01-15T13:00:00.000Z",
    );
  });

  test("applies the zone's summer offset", () => {
    // Lisbon in July is WEST (UTC+1), so 13:00 local is 12:00 UTC.
    expect(instantFrom("2026-07-15", "13:00", "Europe/Lisbon").toISOString()).toBe(
      "2026-07-15T12:00:00.000Z",
    );
  });

  test("handles zones far from UTC in both directions", () => {
    expect(instantFrom("2026-07-15", "08:00", "Asia/Tokyo").toISOString()).toBe(
      "2026-07-14T23:00:00.000Z", // UTC+9
    );
    expect(instantFrom("2026-07-15", "08:00", "Pacific/Honolulu").toISOString()).toBe(
      "2026-07-15T18:00:00.000Z", // UTC-10
    );
  });

  test("resolves a time inside the spring-forward gap to a real instant", () => {
    // 01:30 on 2026-03-29 does not exist in Lisbon; clocks jump 01:00 -> 02:00.
    const result = instantFrom("2026-03-29", "01:30", "Europe/Lisbon");
    expect(Number.isNaN(result.getTime())).toBe(false);
    expect(result.toISOString()).toBe("2026-03-29T01:30:00.000Z");
  });

  test("round-trips through timeIn for an ordinary time", () => {
    const zone = "Europe/Lisbon";
    for (const time of ["00:00", "08:00", "13:45", "23:59"]) {
      expect(timeIn(instantFrom("2026-07-15", time, zone), zone)).toBe(time);
    }
  });

  test("round-trips in a half-hour-offset zone", () => {
    const zone = "Asia/Kolkata"; // UTC+5:30
    expect(timeIn(instantFrom("2026-07-15", "13:45", zone), zone)).toBe("13:45");
  });
});

describe("startOfWeek / weekOf", () => {
  test("returns the Monday of the containing week", () => {
    // 2026-07-26 is a Sunday; its week starts Monday 2026-07-20.
    expect(startOfWeek("2026-07-26")).toBe("2026-07-20");
    expect(startOfWeek("2026-07-20")).toBe("2026-07-20"); // already Monday
    expect(startOfWeek("2026-07-22")).toBe("2026-07-20");
  });

  test("crosses a month boundary", () => {
    // 2026-08-01 is a Saturday.
    expect(startOfWeek("2026-08-01")).toBe("2026-07-27");
  });

  test("weekOf gives seven consecutive days, Monday first", () => {
    const week = weekOf("2026-07-26");
    expect(week).toHaveLength(7);
    expect(week[0]).toBe("2026-07-20");
    expect(week[6]).toBe("2026-07-26");
  });
});

describe("months", () => {
  test("validates month strings", () => {
    expect(isValidMonthString("2026-07")).toBe(true);
    expect(isValidMonthString("2026-13")).toBe(false);
    expect(isValidMonthString("2026-00")).toBe(false);
    expect(isValidMonthString("2026-7")).toBe(false);
    expect(isValidMonthString("2026-07-01")).toBe(false);
  });

  test("addMonths crosses year boundaries", () => {
    expect(addMonths("2026-07", 1)).toBe("2026-08");
    expect(addMonths("2026-12", 1)).toBe("2027-01");
    expect(addMonths("2026-01", -1)).toBe("2025-12");
  });

  test("lastDayOfMonth handles month lengths and leap years", () => {
    expect(lastDayOfMonth("2026-07")).toBe("2026-07-31");
    expect(lastDayOfMonth("2026-06")).toBe("2026-06-30");
    expect(lastDayOfMonth("2026-02")).toBe("2026-02-28");
    expect(lastDayOfMonth("2024-02")).toBe("2024-02-29");
  });

  test("monthOf extracts the month", () => {
    expect(monthOf("2026-07-26")).toBe("2026-07");
  });
});

describe("monthGrid", () => {
  test("is whole Monday-first weeks covering the month", () => {
    const grid = monthGrid("2026-07");
    expect(grid.every((week) => week.length === 7)).toBe(true);
    // July 2026 starts on a Wednesday, so the grid starts Monday 29 June.
    expect(grid[0][0]).toBe("2026-06-29");
    // And must run at least to 31 July.
    expect(grid.at(-1)!.at(-1)! >= "2026-07-31").toBe(true);
  });

  test("every day is consecutive across the whole grid", () => {
    const flat = monthGrid("2026-07").flat();
    for (let i = 1; i < flat.length; i++) {
      expect(flat[i]).toBe(addDays(flat[i - 1], 1));
    }
  });

  test("contains every day of the month exactly once", () => {
    const flat = monthGrid("2026-02");
    const inMonth = flat.flat().filter((d) => d.startsWith("2026-02"));
    expect(inMonth).toHaveLength(28);
    expect(new Set(inMonth).size).toBe(28);
  });

  test("handles a month that starts on a Monday", () => {
    // 2026-06-01 is a Monday — no leading days from May.
    expect(monthGrid("2026-06")[0][0]).toBe("2026-06-01");
  });
});

describe("dayLabel", () => {
  const today = "2026-07-25";

  test("names the days around today", () => {
    expect(dayLabel("2026-07-25", today)).toBe("Today");
    expect(dayLabel("2026-07-24", today)).toBe("Yesterday");
    expect(dayLabel("2026-07-26", today)).toBe("Tomorrow");
  });

  test("falls back to a formatted date further out", () => {
    const label = dayLabel("2026-07-19", today);
    expect(label).not.toBe("Today");
    expect(label).toContain("19");
  });

  test("includes the year only for other years", () => {
    expect(dayLabel("2025-07-19", today)).toContain("2025");
    expect(dayLabel("2026-07-19", today)).not.toContain("2026");
  });
});
