"use client";

import { useActionState } from "react";

import {
  deleteAccountAction,
  type DeleteAccountState,
} from "@/app/settings/actions";

/**
 * Erasure is irreversible and there is no "are you sure" dialog to fall back
 * on without JavaScript, so the confirmation is the form itself: the section
 * stays collapsed, and the action refuses anything but the literal word.
 */
export function DeleteAccount() {
  const [state, formAction, pending] = useActionState<
    DeleteAccountState,
    FormData
  >(deleteAccountAction, undefined);

  return (
    <details className="group rounded-xl border border-rule p-4">
      <summary className="cursor-pointer list-none text-sm text-danger marker:content-none">
        Delete my account
        <span className="ml-2 text-ink-faint group-open:hidden">›</span>
      </summary>

      <form action={formAction} className="mt-4 space-y-3">
        <p className="text-sm text-ink-muted">
          This permanently deletes your account and every meal you have logged.
          It cannot be undone. If you want a copy, export your data first.
        </p>

        <div>
          <label
            htmlFor="delete-password"
            className="block text-xs uppercase tracking-widest text-ink-faint"
          >
            Your password
          </label>
          <input
            id="delete-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="mt-1.5 w-full rounded-lg border border-rule bg-ground-raised px-3 py-2 text-sm text-ink focus:outline-2 focus:outline-offset-1 focus:outline-danger"
          />
        </div>

        <div>
          <label
            htmlFor="confirm"
            className="block text-xs uppercase tracking-widest text-ink-faint"
          >
            Type DELETE to confirm
          </label>
          <input
            id="confirm"
            name="confirm"
            autoComplete="off"
            required
            className="mt-1.5 w-full rounded-lg border border-rule bg-ground-raised px-3 py-2 text-sm text-ink focus:outline-2 focus:outline-offset-1 focus:outline-danger"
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
          {pending ? "Deleting…" : "Delete my account permanently"}
        </button>
      </form>
    </details>
  );
}
