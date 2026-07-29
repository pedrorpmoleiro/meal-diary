import Link from "next/link";
import type { Metadata } from "next";

import { CeiaMark } from "@/components/logo";
import { SetNewPasswordForm } from "@/components/password-reset-forms";
import { dictionary } from "@/lib/i18n";
import { getLocale } from "@/lib/preferences";

export const metadata: Metadata = { title: "Choose a new password" };

export default async function ResetPasswordPage(
  props: PageProps<"/auth/reset">,
) {
  const locale = await getLocale();
  const t = dictionary(locale);

  const search = await props.searchParams;
  // Better Auth appends ?token=... to the redirect it was given.
  const token = typeof search.token === "string" ? search.token : "";

  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-6 py-16">
      <Link href="/" aria-label={t.appName}>
        <CeiaMark className="size-9 text-ink" />
      </Link>

      <h1 className="mt-8 font-display text-3xl leading-tight tracking-tight">
        {t.chooseNewPassword}
      </h1>

      {token ? (
        <SetNewPasswordForm locale={locale} token={token} />
      ) : (
        <>
          <p className="mt-4 text-sm text-danger">{t.errResetLinkInvalid}</p>
          <p className="mt-6 text-sm text-ink-muted">
            <Link
              href="/auth/forgot"
              className="underline underline-offset-4 hover:text-ink"
            >
              {t.forgotPassword}
            </Link>
          </p>
        </>
      )}
    </main>
  );
}
