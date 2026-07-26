import Link from "next/link";

import { CeiaMark } from "@/components/logo";
import { dictionary } from "@/lib/i18n";
import { getLocale } from "@/lib/preferences";

export default async function NotFound() {
  const t = dictionary(await getLocale());

  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-6 py-16">
      <CeiaMark className="size-9 text-ink" />
      <h1 className="mt-8 font-display text-3xl leading-tight tracking-tight">
        {t.notFoundHeading}
      </h1>
      <p className="mt-2 text-sm text-ink-muted">{t.notFoundBody}</p>
      <Link
        href="/"
        className="mt-6 self-start rounded-lg bg-ink px-5 py-2.5 text-sm font-medium text-ground transition-opacity hover:opacity-90"
      >
        {t.goToToday}
      </Link>
    </main>
  );
}
