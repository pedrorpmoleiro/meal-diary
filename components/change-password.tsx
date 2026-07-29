"use client";

import { useActionState } from "react";

import {
  changePasswordAction,
  type ChangePasswordState,
} from "@/app/settings/actions";
import { ChevronRight, Key } from "@/components/icons";
import { dictionary, type Locale } from "@/lib/i18n";

const field =
  "mt-1.5 w-full rounded-lg border border-rule bg-ground-raised px-3 py-2 text-base sm:text-sm text-ink focus:outline-2 focus:outline-offset-1 focus:outline-accent";

const label = "block text-xs uppercase tracking-widest text-ink-faint";

export function ChangePassword({ locale }: { locale: Locale }) {
  const t = dictionary(locale);
  const [state, formAction, pending] = useActionState<
    ChangePasswordState,
    FormData
  >(changePasswordAction, undefined);

  return (
    <details className="group">
      {/* Matches the Sign out button exactly — same border, padding, size and
          hover, so the two account actions read as a pair. */}
      <summary className="inline-flex cursor-pointer list-none items-center gap-2 rounded-lg border border-rule px-4 py-2 text-sm text-ink-muted transition-all duration-200 marker:content-none hover:border-ink-faint hover:text-ink">
        <Key className="size-4" />
        {t.changePassword}
        <ChevronRight className="size-3.5 text-ink-faint transition-transform duration-200 group-open:rotate-90" />
      </summary>

      <form action={formAction} className="mt-4 space-y-3 rounded-xl border border-rule p-4">
        <div>
          <label htmlFor="current-password" className={label}>
            {t.currentPassword}
          </label>
          <input
            id="current-password"
            name="current-password"
            type="password"
            autoComplete="current-password"
            required
            className={field}
          />
        </div>

        <div>
          <label htmlFor="new-password" className={label}>
            {t.newPassword}
          </label>
          <input
            id="new-password"
            name="new-password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            className={field}
          />
        </div>

        <div>
          <label htmlFor="confirm-password" className={label}>
            {t.confirmPassword}
          </label>
          <input
            id="confirm-password"
            name="confirm-password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            className={field}
          />
        </div>

        {state && "error" in state && (
          <p role="alert" className="text-sm text-danger">
            {state.error}
          </p>
        )}
        {state && "ok" in state && (
          <p role="status" className="text-sm text-accent-ink">
            {t.passwordChanged}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-ink px-4 py-2 text-sm font-medium text-ground transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {pending ? t.oneMoment : t.changePassword}
        </button>
      </form>
    </details>
  );
}
