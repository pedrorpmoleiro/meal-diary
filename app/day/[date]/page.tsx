import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";

import { DateNav } from "@/components/date-nav";
import { Calendar, Settings } from "@/components/icons";
import { InstallPrompt } from "@/components/install-prompt";
import { LegalLinks } from "@/components/legal-links";
import { Logo } from "@/components/logo";
import { SlotCard } from "@/components/slot-card";
import { TimeZoneSync } from "@/components/timezone-sync";
import { WeekStrip } from "@/components/week-strip";
import { getTimeZone, requireUser } from "@/lib/dal";
import { isValidDayString, monthOf, todayIn, weekOf } from "@/lib/dates";
import { dictionary } from "@/lib/i18n";
import { getLocale } from "@/lib/preferences";
import { getDay, getFilledSlots } from "@/lib/queries";
import { MEAL_SLOTS } from "@/lib/slots";

// Every read here is session-scoped, so nothing on this route may be cached.
export const dynamic = "force-dynamic";

export async function generateMetadata(
  props: PageProps<"/day/[date]">,
): Promise<Metadata> {
  const { date } = await props.params;
  return { title: isValidDayString(date) ? date : "Day" };
}

export default async function DayPage(props: PageProps<"/day/[date]">) {
  const { date } = await props.params;
  if (!isValidDayString(date)) notFound();

  const [user, timeZone, locale] = await Promise.all([
    requireUser(),
    getTimeZone(),
    getLocale(),
  ]);
  const t = dictionary(locale);
  const today = todayIn(timeZone);

  // The diary is a record, not a plan.
  if (date > today) redirect(`/day/${today}`);

  const [entries, weekFilled] = await Promise.all([
    getDay(user.id, date),
    getFilledSlots(user.id, weekOf(date)),
  ]);
  const bySlot = new Map(entries.map((entry) => [entry.slot, entry]));

  const iconLink =
    "inline-flex size-9 items-center justify-center rounded-full text-ink-muted transition-all duration-200 hover:bg-ground-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

  return (
    <>
      <TimeZoneSync />
      <InstallPrompt locale={locale} />

      <div className="relative mx-auto w-full max-w-md px-4 pb-16 pt-4">
        <header className="fade mb-6 flex items-center justify-between">
          <Link href="/" aria-label={t.appName}>
            <Logo />
          </Link>
          <div className="flex items-center gap-1">
            <Link
              href={`/calendar/${monthOf(date)}`}
              className={iconLink}
              aria-label={t.calendar}
              title={t.calendar}
            >
              <Calendar className="size-5" />
            </Link>
            <Link
              href="/settings"
              className={iconLink}
              aria-label={t.settings}
              title={t.settings}
            >
              <Settings className="size-5" />
            </Link>
          </div>
        </header>

        <DateNav day={date} today={today} locale={locale} />

        <div className="mt-5">
          <WeekStrip day={date} today={today} locale={locale} filled={weekFilled} />
        </div>

        <p className="tnum mt-5 text-center text-xs uppercase tracking-widest text-ink-faint">
          {t.ofSixLogged(entries.length, MEAL_SLOTS.length)}
        </p>

        <ol className="mt-6 space-y-1">
          {MEAL_SLOTS.map((slot, index) => (
            <SlotCard
              key={slot.id}
              slot={slot}
              entry={bySlot.get(slot.id) ?? null}
              day={date}
              timeZone={timeZone}
              locale={locale}
              isLast={index === MEAL_SLOTS.length - 1}
              /* Stagger down the meridian, tracing the shape of a day. */
              index={index}
            />
          ))}
        </ol>

        {/* Whose diary this is. Without it there is no way to tell one
            account from another on a shared device. */}
        <p className="mt-10 text-center text-xs text-ink-faint">
          {user.name ?? user.email} · {timeZone.replace("_", " ")}
        </p>

        <LegalLinks locale={locale} className="mt-6 justify-center" />
      </div>
    </>
  );
}
