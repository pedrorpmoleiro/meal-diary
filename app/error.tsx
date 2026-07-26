"use client";

import { useEffect } from "react";

import { CeiaMark } from "@/components/logo";
import { dictionary, isLocale, type Locale } from "@/lib/i18n";

/**
 * Catches render and data errors below the root layout — most likely a
 * database connection that dropped. The user's entries are safe; this only
 * means the page could not be drawn.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  // The root layout already stamped the locale onto <html lang>, so read it
  // from there rather than plumbing a prop through an error boundary.
  const tag = typeof document === "undefined" ? "en" : document.documentElement.lang;
  const locale: Locale = isLocale(tag) ? tag : "en";
  const t = dictionary(locale);

  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-6 py-16">
      <CeiaMark className="size-9 text-ink" />

      <h1 className="mt-8 font-display text-3xl leading-tight tracking-tight">
        {t.errorHeading}
      </h1>
      <p className="mt-2 text-sm text-ink-muted">
        {t.errorBody}
      </p>

      <div className="mt-6 flex items-center gap-3">
        <button
          onClick={reset}
          className="rounded-lg bg-ink px-5 py-2.5 text-sm font-medium text-ground transition-opacity hover:opacity-90"
        >
          {t.tryAgain}
        </button>
      </div>

      {error.digest && (
        <p className="tnum mt-8 text-xs text-ink-faint">
          {t.reference}: {error.digest}
        </p>
      )}
    </main>
  );
}
