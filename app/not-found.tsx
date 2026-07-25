import Link from "next/link";

import { CeiaMark } from "@/components/logo";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-6 py-16">
      <CeiaMark className="size-9 text-ink" />
      <h1 className="mt-8 font-display text-3xl leading-tight tracking-tight">
        Nothing here
      </h1>
      <p className="mt-2 text-sm text-ink-muted">
        That page isn’t a day in your diary.
      </p>
      <Link
        href="/"
        className="mt-6 self-start rounded-lg bg-ink px-5 py-2.5 text-sm font-medium text-ground transition-opacity hover:opacity-90"
      >
        Go to today
      </Link>
    </main>
  );
}
