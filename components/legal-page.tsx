import Link from "next/link";

import { Logo } from "@/components/logo";
import { dictionary, type Locale } from "@/lib/i18n";

/**
 * Shared chrome for /privacy and /terms. Deliberately plain and readable —
 * legal text people can actually read is part of complying, not decoration.
 */
export function LegalPage({
  title,
  updated,
  locale,
  children,
}: {
  title: string;
  updated: string;
  locale: Locale;
  children: React.ReactNode;
}) {
  const t = dictionary(locale);

  return (
    <div className="mx-auto w-full max-w-2xl px-6 pb-20 pt-6">
      <header className="mb-10 flex items-center justify-between">
        <Link href="/" aria-label="Ceia">
          <Logo />
        </Link>
        <nav className="flex gap-4 text-xs">
          <Link href="/privacy" className="text-ink-muted underline underline-offset-4 hover:text-ink">
            {t.privacy}
          </Link>
          <Link href="/terms" className="text-ink-muted underline underline-offset-4 hover:text-ink">
            {t.terms}
          </Link>
        </nav>
      </header>

      <h1 className="font-display text-4xl leading-tight tracking-tight">{title}</h1>
      <p className="tnum mt-2 text-xs text-ink-faint">
        {locale === "pt" ? "Atualizado em" : "Last updated"} {updated}
      </p>

      {/* These two documents are deliberately not machine-translated: a
          mistranslated privacy policy is a compliance problem, not a typo.
          Until a reviewed Portuguese version exists, say so plainly rather
          than let a Portuguese reader assume this text binds them in their
          own language. */}
      {locale === "pt" && (
        <p
          lang="pt"
          className="mt-6 rounded-xl border border-rule bg-ground-raised p-4 text-sm text-ink-muted"
        >
          Este documento está disponível apenas em inglês. Uma versão portuguesa
          revista está em preparação. Em caso de dúvida sobre o seu conteúdo,
          contacte-nos.
        </p>
      )}

      <div className="legal mt-10" lang="en">
        {children}
      </div>
    </div>
  );
}
