import Link from "next/link";
import type { Metadata } from "next";

import { signInAction } from "@/app/auth/actions";
import { AuthForm } from "@/components/auth-form";
import { CeiaMark } from "@/components/logo";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-6 py-16">
      <Link href="/" aria-label="Ceia">
        <CeiaMark className="size-9 text-ink" />
      </Link>

      <h1 className="mt-8 font-display text-3xl leading-tight tracking-tight">
        Welcome back
      </h1>

      <AuthForm action={signInAction} submitLabel="Sign in" />

      <p className="mt-6 text-sm text-ink-muted">
        No diary yet?{" "}
        <Link
          href="/auth/sign-up"
          className="underline underline-offset-4 hover:text-ink"
        >
          Start one
        </Link>
        .
      </p>
    </main>
  );
}
