import Link from "next/link";
import type { Metadata } from "next";

import {
  setLocaleAction,
  setThemeAction,
  setTimeZoneAction,
} from "@/app/settings/actions";
import { signOutAction } from "@/app/auth/actions";
import { ChangePassword } from "@/components/change-password";
import { DeleteAccount } from "@/components/delete-account";
import { InstallButton } from "@/components/install-button";
import { Download, Monitor, Moon, SignOut, Sun } from "@/components/icons";
import { Logo } from "@/components/logo";
import { getTimeZone, requireUser } from "@/lib/dal";
import { dictionary, LOCALES, LOCALE_NAMES } from "@/lib/i18n";
import {
  COMMON_TIME_ZONES,
  getLocale,
  getTheme,
  isTimeZonePinned,
  THEMES,
} from "@/lib/preferences";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Settings" };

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

/**
 * Shared look for the segmented button groups below. Returns a class string
 * rather than wrapping the label in an element, so the button's accessible
 * name comes straight from its own text.
 */
function segmentedClass(active: boolean): string {
  return `rounded-md px-3 py-1.5 text-sm transition-colors ${
    active ? "bg-ink text-ground" : "text-ink-muted hover:text-ink"
  }`;
}

export default async function SettingsPage() {
  const [user, theme, timeZone, pinned, locale] = await Promise.all([
    requireUser(),
    getTheme(),
    getTimeZone(),
    isTimeZonePinned(),
    getLocale(),
  ]);
  const t = dictionary(locale);

  const ThemeIcons = {
    system: <Monitor className="size-3.5" />,
    light: <Sun className="size-3.5" />,
    dark: <Moon className="size-3.5" />,
  };

  const themeLabels = {
    system: t.themeSystem,
    light: t.themeLight,
    dark: t.themeDark,
  };

  return (
    <div className="mx-auto w-full max-w-md px-4 pb-16 pt-4">
      <header className="mb-8 flex items-center justify-between">
        <Link href="/" aria-label={t.appName}>
          <Logo />
        </Link>
        <Link
          href="/"
          className="text-xs text-ink-muted underline underline-offset-4 hover:text-ink"
        >
          {t.backToToday}
        </Link>
      </header>

      <h1 className="font-display text-3xl leading-tight tracking-tight">
        {t.settings}
      </h1>

      <Section title={t.account}>
        <p className="text-sm">{user.name ?? "—"}</p>
        <p className="mt-0.5 text-sm text-ink-muted">{user.email}</p>

        <form action={signOutAction} className="mt-4">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg border border-rule px-4 py-2 text-sm text-ink-muted transition-all duration-200 hover:border-ink-faint hover:text-ink"
          >
            <SignOut className="size-4" />
            {t.signOut}
          </button>
        </form>

        <div className="mt-4">
          <ChangePassword locale={locale} />
        </div>
      </Section>

      <Section title={t.installApp} description={t.installHelp}>
        <InstallButton locale={locale} />
      </Section>

      <Section title={t.language} description={t.languageHelp}>
        <form action={setLocaleAction} className="inline-flex rounded-lg border border-rule p-0.5">
          {LOCALES.map((option) => (
            <button
              key={option}
              type="submit"
              name="locale"
              value={option}
              aria-pressed={locale === option}
              lang={option}
              className={segmentedClass(locale === option)}
            >
              {LOCALE_NAMES[option]}
            </button>
          ))}
        </form>
      </Section>

      <Section title={t.appearance} description={t.appearanceHelp}>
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
              /* Icon and label sit directly in the button: wrapping them in a
                 span left the button with no accessible name. */
              className={`${segmentedClass(theme === option)} inline-flex items-center gap-1.5`}
            >
              {ThemeIcons[option]}
              {themeLabels[option]}
            </button>
          ))}
        </form>
      </Section>

      <Section title={t.timeZone} description={t.timeZoneHelp}>
        <form action={setTimeZoneAction} className="flex flex-wrap items-center gap-2">
          <select
            name="timezone"
            defaultValue={pinned ? timeZone : "auto"}
            className="min-w-0 flex-1 rounded-lg border border-rule bg-ground-raised px-3 py-2 text-base sm:text-sm text-ink focus:outline-2 focus:outline-offset-1 focus:outline-accent"
          >
            <option value="auto">{t.useMyDevice(timeZone)}</option>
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
            {t.save}
          </button>
        </form>
      </Section>

      <Section title={t.yourData} description={t.yourDataHelp}>
        <a
          href="/api/export"
          download
          className="inline-flex items-center gap-2 rounded-lg border border-rule px-4 py-2 text-sm text-ink-muted transition-all duration-200 hover:border-ink-faint hover:text-ink"
        >
          <Download className="size-4" />
          {t.exportData}
        </a>

        <div className="mt-4">
          <DeleteAccount locale={locale} />
        </div>
      </Section>

      <Section title={t.about}>
        <ul className="space-y-2 text-sm">
          <li>
            <Link href="/privacy" className="text-ink-muted underline underline-offset-4 hover:text-ink">
              {t.privacyPolicy}
            </Link>
          </li>
          <li>
            <Link href="/terms" className="text-ink-muted underline underline-offset-4 hover:text-ink">
              {t.termsOfUse}
            </Link>
          </li>
        </ul>
      </Section>
    </div>
  );
}
