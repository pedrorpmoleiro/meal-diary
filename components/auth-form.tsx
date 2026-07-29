"use client";

import { useActionState } from "react";

import type { AuthFormState } from "@/app/auth/actions";
import { dictionary, type Locale } from "@/lib/i18n";

const field =
  "w-full rounded-lg border border-rule bg-ground-raised px-3 py-2.5 text-base sm:text-sm text-ink placeholder:text-ink-faint focus:border-ink-faint focus:outline-2 focus:outline-offset-1 focus:outline-accent";

export function AuthForm({
  action,
  submitLabel,
  withName,
  locale,
}: {
  action: (
    state: AuthFormState,
    formData: FormData,
  ) => Promise<AuthFormState>;
  submitLabel: string;
  withName?: boolean;
  locale: Locale;
}) {
  const t = dictionary(locale);
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(
    action,
    undefined,
  );

  return (
    <form action={formAction} className="mt-8 space-y-4">
      {withName && (
        <div className="space-y-1.5">
          <label htmlFor="name" className="text-xs uppercase tracking-widest text-ink-faint">
            {t.name}
          </label>
          <input id="name" name="name" autoComplete="name" className={field} />
        </div>
      )}

      <div className="space-y-1.5">
        <label htmlFor="email" className="text-xs uppercase tracking-widest text-ink-faint">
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

      <div className="space-y-1.5">
        <label htmlFor="password" className="text-xs uppercase tracking-widest text-ink-faint">
          {t.password}
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete={withName ? "new-password" : "current-password"}
          className={field}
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
        className="w-full rounded-lg bg-ink px-4 py-2.5 text-sm font-medium text-ground transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {pending ? t.oneMoment : submitLabel}
      </button>
    </form>
  );
}
