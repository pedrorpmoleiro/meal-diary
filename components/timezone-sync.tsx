"use client";

import { useEffect } from "react";

/**
 * Diary days are the user's local days, but the server has no way to know
 * which zone that is. This writes it to a cookie once, then stays out of the
 * way. Read server-side by `getTimeZone()` in lib/dal.ts.
 */
export function TimeZoneSync() {
  useEffect(() => {
    const cookie = (name: string) =>
      document.cookie
        .split("; ")
        .find((c) => c.startsWith(`${name}=`))
        ?.slice(name.length + 1);

    // The user chose a zone in Settings; don't fight them.
    if (cookie("tz_pinned") === "1") return;

    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!zone) return;

    const current = cookie("tz");

    if (current === encodeURIComponent(zone)) return;

    document.cookie = `tz=${encodeURIComponent(zone)}; path=/; max-age=31536000; samesite=lax`;
    // The current page was rendered against the old (or missing) zone.
    if (!current) location.reload();
  }, []);

  return null;
}
