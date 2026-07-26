import Link from "next/link";

import { Logo } from "@/components/logo";

/**
 * Shared chrome for /privacy and /terms. Deliberately plain and readable —
 * legal text people can actually read is part of complying, not decoration.
 */
export function LegalPage({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-2xl px-6 pb-20 pt-6">
      <header className="mb-10 flex items-center justify-between">
        <Link href="/" aria-label="Ceia">
          <Logo />
        </Link>
        <nav className="flex gap-4 text-xs">
          <Link href="/privacy" className="text-ink-muted underline underline-offset-4 hover:text-ink">
            Privacy
          </Link>
          <Link href="/terms" className="text-ink-muted underline underline-offset-4 hover:text-ink">
            Terms
          </Link>
        </nav>
      </header>

      <h1 className="font-display text-4xl leading-tight tracking-tight">{title}</h1>
      <p className="tnum mt-2 text-xs text-ink-faint">Last updated {updated}</p>

      <div className="legal mt-10">{children}</div>
    </div>
  );
}
