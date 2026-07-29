import Link from "next/link";
import type { Metadata } from "next";

import { CeiaMark } from "@/components/logo";
import { RequestResetForm } from "@/components/password-reset-forms";
import { dictionary } from "@/lib/i18n";
import { getLocale } from "@/lib/preferences";

export const metadata: Metadata = { title: "Reset your password" };

export default async function ForgotPasswordPage() {
  const locale = await getLocale();
  const t = dictionary(locale);

  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-6 py-16">
      <Link href="/" aria-label={t.appName}>
        <CeiaMark className="size-9 text-ink" />
      </Link>

      <h1 className="mt-8 font-display text-3xl leading-tight tracking-tight">
        {t.resetPasswordHeading}
      </h1>
      <p className="mt-2 text-sm text-ink-muted">{t.resetPasswordIntro}</p>

      <RequestResetForm locale={locale} />

      <p className="mt-6 text-sm text-ink-muted">
        <Link
          href="/auth/sign-in"
          className="underline underline-offset-4 hover:text-ink"
        >
          {t.backToSignIn}
        </Link>
      </p>
    </main>
  );
}
