import Link from "next/link";
import type { Metadata } from "next";

import { signUpAction } from "@/app/auth/actions";
import { AuthForm } from "@/components/auth-form";
import { CeiaMark } from "@/components/logo";
import { dictionary } from "@/lib/i18n";
import { getLocale } from "@/lib/preferences";

export const metadata: Metadata = { title: "Start a diary" };

export default async function SignUpPage() {
  const locale = await getLocale();
  const t = dictionary(locale);

  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-6 py-16">
      <Link href="/" aria-label={t.appName}>
        <CeiaMark className="size-9 text-ink" />
      </Link>

      <h1 className="mt-8 font-display text-3xl leading-tight tracking-tight">
        {t.startADiaryHeading}
      </h1>
      <p className="mt-2 text-sm text-ink-muted">{t.startADiarySub}</p>

      <AuthForm
        action={signUpAction}
        submitLabel={t.createAccount}
        locale={locale}
        withName
      />

      {/* Named before the account exists, not buried in a footer — the point
          is that you know what you are agreeing to. */}
      <p className="mt-5 text-xs leading-relaxed text-ink-faint">
        {t.consentBefore}{" "}
        <Link href="/terms" className="underline underline-offset-4 hover:text-ink">
          {t.termsOfUse.toLowerCase()}
        </Link>{" "}
        {t.consentAnd}{" "}
        <Link href="/privacy" className="underline underline-offset-4 hover:text-ink">
          {t.privacyPolicy.toLowerCase()}
        </Link>
        {t.consentAfter}
      </p>

      <p className="mt-6 text-sm text-ink-muted">
        {t.alreadyHaveOne}{" "}
        <Link
          href="/auth/sign-in"
          className="underline underline-offset-4 hover:text-ink"
        >
          {t.signIn}
        </Link>
        .
      </p>
    </main>
  );
}
