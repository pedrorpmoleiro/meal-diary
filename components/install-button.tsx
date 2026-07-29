"use client";

import { useEffect, useState } from "react";

import { Download } from "@/components/icons";
import { dictionary, type Locale } from "@/lib/i18n";
import { useIsIos, useIsStandalone } from "@/lib/use-platform";

type InstallEvent = Event & { prompt: () => Promise<void> };

/**
 * The Settings entry point, for anyone who dismissed the prompt. Unlike the
 * prompt it ignores the "dismissed" flag — asking for it here is explicit.
 */
export function InstallButton({ locale }: { locale: Locale }) {
  const t = dictionary(locale);
  const standalone = useIsStandalone();
  const isIos = useIsIos();
  const [deferred, setDeferred] = useState<InstallEvent | null>(null);

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setDeferred(event as InstallEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (standalone) {
    return <p className="text-sm text-ink-muted">{t.installed}</p>;
  }

  if (isIos) {
    return <p className="text-sm text-ink-muted">{t.installIosHelp}</p>;
  }

  if (!deferred) {
    // Chromium only fires the event when the app qualifies for installation,
    // so saying nothing is better than offering a button that cannot work.
    return <p className="text-sm text-ink-faint">{t.installHelp}</p>;
  }

  return (
    <button
      onClick={async () => {
        await deferred.prompt();
        setDeferred(null);
      }}
      className="inline-flex items-center gap-2 rounded-lg border border-rule px-4 py-2 text-sm text-ink-muted transition-all duration-200 hover:border-ink-faint hover:text-ink"
    >
      <Download className="size-4" />
      {t.install}
    </button>
  );
}
