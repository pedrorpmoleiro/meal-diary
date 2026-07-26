/**
 * The six slots of the day. This is the one place they are defined — the day
 * view, week view, editor, and database enum all derive from it, in this order.
 *
 * `defaultTime` is only a starting value for the time picker; nothing enforces
 * it. `tone` maps to the CSS custom properties in globals.css that ramp from
 * morning gold down to night indigo, and follows the light/dark theme.
 *
 * `toneOnDark` repeats the dark-theme value as a literal, for the OG image:
 * Satori cannot resolve CSS variables. globals.css remains the source of truth
 * for anything rendered in the browser.
 */
import type { Locale } from "@/lib/i18n";

export const MEAL_SLOTS = [
  {
    id: "breakfast",
    label: "Breakfast",
    pt: "pequeno-almoço",
    defaultTime: "08:00",
    tone: "var(--slot-1)",
    toneOnDark: "#f0bd6a",
  },
  {
    id: "mid_morning",
    label: "Mid-morning",
    pt: "meio da manhã",
    defaultTime: "10:30",
    tone: "var(--slot-2)",
    toneOnDark: "#e5a256",
  },
  {
    id: "lunch",
    label: "Lunch",
    pt: "almoço",
    defaultTime: "13:00",
    tone: "var(--slot-3)",
    toneOnDark: "#d4885c",
  },
  {
    id: "afternoon_snack",
    label: "Afternoon snack",
    pt: "lanche",
    defaultTime: "17:00",
    tone: "var(--slot-4)",
    toneOnDark: "#b8756a",
  },
  {
    id: "dinner",
    label: "Dinner",
    pt: "jantar",
    defaultTime: "20:00",
    tone: "var(--slot-5)",
    toneOnDark: "#8a6d9c",
  },
  {
    id: "supper",
    label: "Supper",
    pt: "ceia",
    defaultTime: "23:00",
    tone: "var(--slot-6)",
    toneOnDark: "#8f88c9",
  },
] as const;

export type MealSlotId = (typeof MEAL_SLOTS)[number]["id"];
export type MealSlot = (typeof MEAL_SLOTS)[number];

export const MEAL_SLOT_IDS = MEAL_SLOTS.map((s) => s.id) as readonly MealSlotId[];

export function isMealSlotId(value: string): value is MealSlotId {
  return (MEAL_SLOT_IDS as readonly string[]).includes(value);
}

export function getSlot(id: MealSlotId): MealSlot {
  const slot = MEAL_SLOTS.find((s) => s.id === id);
  if (!slot) throw new Error(`Unknown meal slot: ${id}`);
  return slot;
}

/**
 * The slot's name in the reading language. Both names already live on the slot
 * — in English the Portuguese one is shown underneath as a grace note, which
 * would be redundant when the whole app is already in Portuguese.
 */
export function slotLabel(slot: MealSlot, locale: Locale): string {
  if (locale !== "pt") return slot.label;
  return slot.pt.charAt(0).toUpperCase() + slot.pt.slice(1);
}

/** The secondary name under the heading, or null when it would just repeat. */
export function slotSubLabel(slot: MealSlot, locale: Locale): string | null {
  return locale === "pt" ? null : slot.pt;
}
