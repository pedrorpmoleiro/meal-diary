"use client";

import { useEffect } from "react";

/**
 * Diary days are the user's local days, but the server has no way to know
 * which zone that is. This writes it to a cookie once, then stays out of the
 * way. Read server-side by `getTimeZone()` in lib/dal.ts.
 */
export function TimeZoneSync() {
  useEffect(() => {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!zone) return;

    const current = document.cookie
      .split("; ")
      .find((c) => c.startsWith("tz="))
      ?.slice(3);

    if (current === encodeURIComponent(zone)) return;

    document.cookie = `tz=${encodeURIComponent(zone)}; path=/; max-age=31536000; samesite=lax`;
    // The current page was rendered against the old (or missing) zone.
    if (!current) location.reload();
  }, []);

  return null;
}
