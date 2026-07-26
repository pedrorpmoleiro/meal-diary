import Link from "next/link";
import { redirect } from "next/navigation";

import { CeiaMark } from "@/components/logo";
import { TimeZoneSync } from "@/components/timezone-sync";
import { getCurrentUser, getTimeZone } from "@/lib/dal";
import { todayIn } from "@/lib/dates";
import { MEAL_SLOTS } from "@/lib/slots";

export const dynamic = "force-dynamic";

export default async function Home() {
  const user = await getCurrentUser();
  if (user) redirect(`/day/${todayIn(await getTimeZone())}`);

  return (
    <>
      <TimeZoneSync />

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-16">
        <CeiaMark className="size-12 text-ink" />

        <h1 className="mt-8 font-display text-5xl leading-[1.05] tracking-tight">
          A diary for the six-meal day.
        </h1>

        <p className="mt-5 text-ink-muted">
          Most food apps give you three meals and a bucket called “snacks”. Ceia
          gives you the day as it is actually eaten — from breakfast through to
          the last small thing before bed.
        </p>

        {/* The six slots are the product, so they are the hero. */}
        <ol className="mt-10 space-y-3">
          {MEAL_SLOTS.map((slot, index) => (
            <li key={slot.id} className="flex items-center gap-4">
              <span className="relative flex justify-center">
                {index < MEAL_SLOTS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute top-3 h-6 w-px bg-rule"
                  />
                )}
                <span
                  aria-hidden="true"
                  className="size-3 shrink-0 rounded-full"
                  style={{ backgroundColor: slot.tone }}
                />
              </span>
              <span className="text-sm">
                {slot.label}
                <span className="ml-2 text-ink-faint">{slot.pt}</span>
              </span>
            </li>
          ))}
        </ol>

        <p className="mt-10 text-sm text-ink-muted">
          Log what you ate and drank, when, and whether you were home or out. No
          calorie counting, no scoring, no streaks to break.
        </p>

        <div className="mt-8 flex items-center gap-3">
          <Link
            href="/auth/sign-up"
            className="rounded-lg bg-ink px-5 py-2.5 text-sm font-medium text-ground transition-opacity hover:opacity-90"
          >
            Start a diary
          </Link>
          <Link
            href="/auth/sign-in"
            className="px-2 py-2.5 text-sm text-ink-muted underline underline-offset-4 hover:text-ink"
          >
            Sign in
          </Link>
        </div>

        <footer className="mt-16 flex gap-4 border-t border-rule pt-6 text-xs">
          <Link href="/privacy" className="text-ink-muted underline underline-offset-4 hover:text-ink">
            Privacy
          </Link>
          <Link href="/terms" className="text-ink-muted underline underline-offset-4 hover:text-ink">
            Terms
          </Link>
        </footer>
      </main>
    </>
  );
}
