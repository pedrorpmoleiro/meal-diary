import { describe, expect, test } from "bun:test";

import {
  addDays,
  dayLabel,
  daysEndingAt,
  formatDayIn,
  instantFrom,
  isValidDayString,
  timeIn,
  todayIn,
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
