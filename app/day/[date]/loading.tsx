import { dictionary } from "@/lib/i18n";
import { getLocale } from "@/lib/preferences";
import { MEAL_SLOTS } from "@/lib/slots";

/**
 * Mirrors the day view's meridian so the six stations don't jump into place
 * once the query lands.
 */
export default async function Loading() {
  const t = dictionary(await getLocale());

  return (
    <div className="mx-auto w-full max-w-md px-4 pb-16 pt-4" aria-busy="true">
      <div className="mb-8 h-6" />
      <div className="mx-auto h-8 w-32 animate-pulse rounded bg-rule" />

      <ol className="mt-14 space-y-1">
        {MEAL_SLOTS.map((slot, index) => (
          <li key={slot.id} className="relative flex gap-4 pb-1">
            {index < MEAL_SLOTS.length - 1 && (
              <span className="absolute left-[7px] top-5 bottom-0 w-px bg-rule" />
            )}
            <span
              className="relative z-10 mt-[7px] size-[15px] shrink-0 rounded-full border-2"
              style={{ borderColor: slot.tone }}
            />
            <div className="flex-1 px-3 py-2">
              <div className="h-4 w-28 animate-pulse rounded bg-rule" />
              <div className="mt-2.5 h-3 w-40 animate-pulse rounded bg-rule opacity-60" />
            </div>
          </li>
        ))}
      </ol>

      <span className="sr-only">{t.loadingDay}</span>
    </div>
  );
}
