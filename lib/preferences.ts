import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";

/**
 * User preferences that need to be known while rendering on the server.
 *
 * They live in cookies rather than the database on purpose: the theme has to
 * be known before the first byte of HTML is written, and a signed-out visitor
 * on the landing page has no row to read from. Nothing here is personal data
 * beyond the timezone, and all of it is strictly functional — see /privacy.
 */

import { isLocale, LOCALE_COOKIE, type Locale } from "@/lib/i18n";

export const THEMES = ["system", "light", "dark"] as const;
export type Theme = (typeof THEMES)[number];

export const THEME_COOKIE = "theme";
export const TZ_COOKIE = "tz";
/** Set when the user picks a zone explicitly, so TimeZoneSync stops overwriting it. */
export const TZ_PINNED_COOKIE = "tz_pinned";

export function isTheme(value: string): value is Theme {
  return (THEMES as readonly string[]).includes(value);
}

export function isValidTimeZone(value: string): boolean {
  try {
    new Intl.DateTimeFormat("en-CA", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

export const getTheme = cache(async (): Promise<Theme> => {
  const value = (await cookies()).get(THEME_COOKIE)?.value;
  return value && isTheme(value) ? value : "system";
});

/**
 * Portuguese only when explicitly chosen. Guessing from Accept-Language would
 * make the language flip depending on which device you opened the diary on.
 */
export const getLocale = cache(async (): Promise<Locale> => {
  const value = (await cookies()).get(LOCALE_COOKIE)?.value;
  return value && isLocale(value) ? value : "en";
});

export const isTimeZonePinned = cache(async (): Promise<boolean> => {
  return (await cookies()).get(TZ_PINNED_COOKIE)?.value === "1";
});

/** A short, deliberately unexhaustive list — anything else keeps device detection. */
export const COMMON_TIME_ZONES = [
  "Europe/Lisbon",
  "Atlantic/Azores",
  "Atlantic/Madeira",
  "Europe/Madrid",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "America/Sao_Paulo",
  "America/New_York",
  "America/Los_Angeles",
  "UTC",
] as const;
