"use client";

import { useActionState } from "react";

import {
  requestPasswordResetAction,
  resetPasswordAction,
  type ResetPasswordState,
  type ResetRequestState,
} from "@/app/auth/actions";
import { dictionary, type Locale } from "@/lib/i18n";

const field =
  "w-full rounded-lg border border-rule bg-ground-raised px-3 py-2.5 text-base sm:text-sm text-ink placeholder:text-ink-faint focus:border-ink-faint focus:outline-2 focus:outline-offset-1 focus:outline-accent";
const label = "text-xs uppercase tracking-widest text-ink-faint";
const submit =
  "w-full rounded-lg bg-ink px-4 py-2.5 text-sm font-medium text-ground transition-opacity hover:opacity-90 disabled:opacity-50";

/** Step one: ask for the link. */
export function RequestResetForm({ locale }: { locale: Locale }) {
  const t = dictionary(locale);
  const [state, formAction, pending] = useActionState<ResetRequestState, FormData>(
    requestPasswordResetAction,
    undefined,
  );

  // Deliberately the same confirmation whether or not the address exists.
  if (state && "sent" in state) {
    return (
      <p role="status" className="mt-8 text-sm text-ink-muted">
        {t.resetLinkSent}
      </p>
    );
  }

  return (
    <form action={formAction} className="mt-8 space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="email" className={label}>
          {t.email}
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className={field}
        />
      </div>

      {state && "error" in state && (
        <p role="alert" className="text-sm text-danger">
          {state.error}
        </p>
      )}

      <button type="submit" disabled={pending} className={submit}>
        {pending ? t.oneMoment : t.sendResetLink}
      </button>
    </form>
  );
}

/** Step two: the token arrives in the emailed link. */
export function SetNewPasswordForm({
  locale,
  token,
}: {
  locale: Locale;
  token: string;
}) {
  const t = dictionary(locale);
  const [state, formAction, pending] = useActionState<ResetPasswordState, FormData>(
    resetPasswordAction,
    undefined,
  );

  return (
    <form action={formAction} className="mt-8 space-y-4">
      <input type="hidden" name="token" value={token} />

      <div className="space-y-1.5">
        <label htmlFor="password" className={label}>
          {t.newPassword}
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className={field}
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="confirm" className={label}>
          {t.confirmPassword}
        </label>
        <input
          id="confirm"
          name="confirm"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className={field}
        />
      </div>

      {state?.error && (
        <p role="alert" className="text-sm text-danger">
          {state.error}
        </p>
      )}

      <button type="submit" disabled={pending} className={submit}>
        {pending ? t.oneMoment : t.setNewPassword}
      </button>
    </form>
  );
}
