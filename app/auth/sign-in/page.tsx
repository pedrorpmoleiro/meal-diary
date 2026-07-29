import Link from "next/link";
import type { Metadata } from "next";

import { signInAction } from "@/app/auth/actions";
import { AuthForm } from "@/components/auth-form";
import { CeiaMark } from "@/components/logo";
import { dictionary } from "@/lib/i18n";
import { getLocale } from "@/lib/preferences";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage() {
  const locale = await getLocale();
  const t = dictionary(locale);

  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-6 py-16">
      <Link href="/" aria-label={t.appName}>
        <CeiaMark className="size-9 text-ink" />
      </Link>

      <h1 className="mt-8 font-display text-3xl leading-tight tracking-tight">
        {t.welcomeBack}
      </h1>

      <AuthForm action={signInAction} submitLabel={t.signIn} locale={locale} />

      <p className="mt-4 text-sm">
        <Link
          href="/auth/forgot"
          className="text-ink-muted underline underline-offset-4 hover:text-ink"
        >
          {t.forgotPassword}
        </Link>
      </p>

      <p className="mt-6 text-sm text-ink-muted">
        {t.noDiaryYet}{" "}
        <Link
          href="/auth/sign-up"
          className="underline underline-offset-4 hover:text-ink"
        >
          {t.startOne}
        </Link>
        .
      </p>
    </main>
  );
}
