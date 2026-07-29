"use client";

import { useActionState } from "react";

import {
  deleteAccountAction,
  type DeleteAccountState,
} from "@/app/settings/actions";
import { ChevronRight, Trash } from "@/components/icons";
import { dictionary, type Locale } from "@/lib/i18n";

/**
 * Erasure is irreversible and there is no "are you sure" dialog to fall back
 * on without JavaScript, so the confirmation is the form itself: the section
 * stays collapsed, and the action refuses anything but the literal word.
 */
export function DeleteAccount({ locale }: { locale: Locale }) {
  const t = dictionary(locale);
  const [state, formAction, pending] = useActionState<
    DeleteAccountState,
    FormData
  >(deleteAccountAction, undefined);

  return (
    <details className="group rounded-xl border border-rule p-4">
      <summary className="cursor-pointer list-none text-sm text-danger marker:content-none">
        {t.deleteAccount}
        <span className="ml-2 text-ink-faint group-open:hidden">›</span>
      </summary>

      <form action={formAction} className="mt-4 space-y-3">
        <p className="text-sm text-ink-muted">
          {t.deleteAccountWarning}
        </p>

        <div>
          <label
            htmlFor="delete-password"
            className="block text-xs uppercase tracking-widest text-ink-faint"
          >
            {t.yourPassword}
          </label>
          <input
            id="delete-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="mt-1.5 w-full rounded-lg border border-rule bg-ground-raised px-3 py-2 text-base sm:text-sm text-ink focus:outline-2 focus:outline-offset-1 focus:outline-danger"
          />
        </div>

        <div>
          <label
            htmlFor="confirm"
            className="block text-xs uppercase tracking-widest text-ink-faint"
          >
            {t.typeDeleteToConfirm}
          </label>
          <input
            id="confirm"
            name="confirm"
            autoComplete="off"
            required
            className="mt-1.5 w-full rounded-lg border border-rule bg-ground-raised px-3 py-2 text-base sm:text-sm text-ink focus:outline-2 focus:outline-offset-1 focus:outline-danger"
          />
        </div>

        {state?.error && (
          <p role="alert" className="text-sm text-danger">
            {state.error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="rounded-lg border border-danger px-4 py-2 text-sm text-danger transition-colors hover:bg-danger hover:text-ground disabled:opacity-50"
        >
          {pending ? t.deleting : t.deletePermanently}
        </button>
      </form>
    </details>
  );
}
