import Link from "next/link";

import { dictionary, type Locale } from "@/lib/i18n";

/**
 * Privacy and terms, reachable from anywhere a person actually is — not only
 * from the landing page they saw once before signing up.
 */
export function LegalLinks({
  locale,
  className = "",
}: {
  locale: Locale;
  className?: string;
}) {
  const t = dictionary(locale);

  return (
    <nav className={`flex gap-4 text-xs ${className}`}>
      <Link
        href="/privacy"
        className="text-ink-faint underline underline-offset-4 hover:text-ink"
      >
        {t.privacy}
      </Link>
      <Link
        href="/terms"
        className="text-ink-faint underline underline-offset-4 hover:text-ink"
      >
        {t.terms}
      </Link>
    </nav>
  );
}
