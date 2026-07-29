"use client";

import { useEffect, useState } from "react";

import { Close } from "@/components/icons";
import { dictionary, type Locale } from "@/lib/i18n";
import { useIsIos, useIsStandalone } from "@/lib/use-platform";

/**
 * Chromium fires `beforeinstallprompt` and lets us defer it to our own button.
 * Safari fires nothing and has no API, so iOS gets instructions instead — the
 * Share → Add to Home Screen route is the only one that exists there.
 */
type InstallEvent = Event & { prompt: () => Promise<void> };

const DISMISSED_KEY = "ceia:install-dismissed";

export function InstallPrompt({ locale }: { locale: Locale }) {
  const t = dictionary(locale);
  const standalone = useIsStandalone();
  const isIos = useIsIos();

  const [deferred, setDeferred] = useState<InstallEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (standalone) return;

    const onPrompt = (event: Event) => {
      // Keep the browser's own mini-infobar from appearing; we show our own.
      event.preventDefault();
      // Set from an event handler, not from the effect body.
      setDeferred(event as InstallEvent);
    };

    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, [standalone]);

  const alreadyDismissed =
    dismissed ||
    (typeof window !== "undefined" &&
      window.localStorage.getItem(DISMISSED_KEY) !== null);

  const dismiss = () => {
    localStorage.setItem(DISMISSED_KEY, "1");
    setDismissed(true);
    setDeferred(null);
  };

  if (standalone || alreadyDismissed) return null;
  // On iOS there is no event to wait for; elsewhere, no event means the app
  // does not currently qualify for installation.
  if (!isIos && !deferred) return null;

  return (
    <div
      role="dialog"
      aria-label={t.installApp}
      className="rise fixed inset-x-3 bottom-3 z-50 rounded-2xl border border-rule bg-ground-raised p-4 shadow-lg [padding-bottom:calc(1rem+env(safe-area-inset-bottom))] sm:mx-auto sm:max-w-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-display text-base leading-none tracking-tight">
            {t.installApp}
          </p>
          <p className="mt-1.5 text-sm text-ink-muted">
            {deferred ? t.installHelp : t.installIosHelp}
          </p>
        </div>
        <button
          onClick={dismiss}
          aria-label={t.installNotNow}
          className="-mr-1 -mt-1 shrink-0 rounded-full p-1.5 text-ink-faint transition-colors hover:bg-ground hover:text-ink"
        >
          <Close className="size-4" />
        </button>
      </div>

      {deferred && (
        <div className="mt-3 flex items-center gap-2">
          <button
            onClick={async () => {
              await deferred.prompt();
              // The event is single-use whatever the user chooses.
              dismiss();
            }}
            className="rounded-lg bg-ink px-4 py-2 text-sm font-medium text-ground transition-opacity hover:opacity-90"
          >
            {t.install}
          </button>
          <button
            onClick={dismiss}
            className="px-2 py-2 text-sm text-ink-muted hover:text-ink"
          >
            {t.installNotNow}
          </button>
        </div>
      )}
    </div>
  );
}
