import Link from "next/link";
import type { Metadata } from "next";

import { setThemeAction, setTimeZoneAction } from "@/app/settings/actions";
import { signOutAction } from "@/app/auth/actions";
import { DeleteAccount } from "@/components/delete-account";
import { Logo } from "@/components/logo";
import { getTimeZone, requireUser } from "@/lib/dal";
import {
  COMMON_TIME_ZONES,
  getTheme,
  isTimeZonePinned,
  THEMES,
} from "@/lib/preferences";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Settings" };

const THEME_LABELS: Record<(typeof THEMES)[number], string> = {
  system: "System",
  light: "Light",
  dark: "Dark",
};

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-rule py-6">
      <h2 className="font-display text-lg leading-none tracking-tight">{title}</h2>
      {description && <p className="mt-1.5 text-sm text-ink-muted">{description}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default async function SettingsPage() {
  const [user, theme, timeZone, pinned] = await Promise.all([
    requireUser(),
    getTheme(),
    getTimeZone(),
    isTimeZonePinned(),
  ]);

  return (
    <div className="mx-auto w-full max-w-md px-4 pb-16 pt-4">
      <header className="mb-8 flex items-center justify-between">
        <Link href="/" aria-label="Ceia">
          <Logo />
        </Link>
        <Link
          href="/"
          className="text-xs text-ink-muted underline underline-offset-4 hover:text-ink"
        >
          Back to today
        </Link>
      </header>

      <h1 className="font-display text-3xl leading-tight tracking-tight">Settings</h1>

      <Section title="Account">
        <p className="text-sm">{user.name ?? "—"}</p>
        <p className="mt-0.5 text-sm text-ink-muted">{user.email}</p>

        <form action={signOutAction} className="mt-4">
          <button
            type="submit"
            className="rounded-lg border border-rule px-4 py-2 text-sm text-ink-muted transition-colors hover:border-ink-faint hover:text-ink"
          >
            Sign out
          </button>
        </form>
      </Section>

      <Section
        title="Appearance"
        description="Ceia follows your device by default. The last slot of the day is called ceia for a reason — dark suits it."
      >
        {/* Plain submit buttons: works without JavaScript, and the choice is
            applied server-side so there is no flash of the previous theme. */}
        <form action={setThemeAction} className="inline-flex rounded-lg border border-rule p-0.5">
          {THEMES.map((option) => (
            <button
              key={option}
              type="submit"
              name="theme"
              value={option}
              aria-pressed={theme === option}
              className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
                theme === option
                  ? "bg-ink text-ground"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              {THEME_LABELS[option]}
            </button>
          ))}
        </form>
      </Section>

      <Section
        title="Time zone"
        description="Diary days are your local days, so this decides where one day ends and the next begins."
      >
        <form action={setTimeZoneAction} className="flex flex-wrap items-center gap-2">
          <select
            name="timezone"
            defaultValue={pinned ? timeZone : "auto"}
            className="min-w-0 flex-1 rounded-lg border border-rule bg-ground-raised px-3 py-2 text-sm text-ink focus:outline-2 focus:outline-offset-1 focus:outline-accent"
          >
            <option value="auto">Use my device ({timeZone})</option>
            {COMMON_TIME_ZONES.map((zone) => (
              <option key={zone} value={zone}>
                {zone.replace("_", " ")}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-lg bg-ink px-4 py-2 text-sm font-medium text-ground transition-opacity hover:opacity-90"
          >
            Save
          </button>
        </form>
      </Section>

      <Section
        title="Your data"
        description="Your diary belongs to you. Take a copy whenever you like, or remove it entirely."
      >
        <a
          href="/api/export"
          download
          className="inline-block rounded-lg border border-rule px-4 py-2 text-sm text-ink-muted transition-colors hover:border-ink-faint hover:text-ink"
        >
          Export my data (JSON)
        </a>

        <div className="mt-4">
          <DeleteAccount />
        </div>
      </Section>

      <Section title="About">
        <ul className="space-y-2 text-sm">
          <li>
            <Link href="/privacy" className="text-ink-muted underline underline-offset-4 hover:text-ink">
              Privacy policy
            </Link>
          </li>
          <li>
            <Link href="/terms" className="text-ink-muted underline underline-offset-4 hover:text-ink">
              Terms of use
            </Link>
          </li>
        </ul>
      </Section>
    </div>
  );
}
