import Link from "next/link";
import type { Metadata } from "next";

import { signUpAction } from "@/app/auth/actions";
import { AuthForm } from "@/components/auth-form";
import { CeiaMark } from "@/components/logo";

export const metadata: Metadata = { title: "Start a diary" };

export default function SignUpPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-6 py-16">
      <Link href="/" aria-label="Ceia">
        <CeiaMark className="size-9 text-ink" />
      </Link>

      <h1 className="mt-8 font-display text-3xl leading-tight tracking-tight">
        Start a diary
      </h1>
      <p className="mt-2 text-sm text-ink-muted">
        Six slots a day. Fill in as many as you like.
      </p>

      <AuthForm action={signUpAction} submitLabel="Create account" withName />

      <p className="mt-6 text-sm text-ink-muted">
        Already have one?{" "}
        <Link
          href="/auth/sign-in"
          className="underline underline-offset-4 hover:text-ink"
        >
          Sign in
        </Link>
        .
      </p>
    </main>
  );
}
