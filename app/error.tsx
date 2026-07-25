"use client";

import { useEffect } from "react";

import { CeiaMark } from "@/components/logo";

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

  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-6 py-16">
      <CeiaMark className="size-9 text-ink" />

      <h1 className="mt-8 font-display text-3xl leading-tight tracking-tight">
        That didn’t load
      </h1>
      <p className="mt-2 text-sm text-ink-muted">
        Something went wrong reading your diary. Nothing you logged has been
        lost.
      </p>

      <div className="mt-6 flex items-center gap-3">
        <button
          onClick={reset}
          className="rounded-lg bg-ink px-5 py-2.5 text-sm font-medium text-ground transition-opacity hover:opacity-90"
        >
          Try again
        </button>
      </div>

      {error.digest && (
        <p className="tnum mt-8 text-xs text-ink-faint">
          Reference: {error.digest}
        </p>
      )}
    </main>
  );
}
