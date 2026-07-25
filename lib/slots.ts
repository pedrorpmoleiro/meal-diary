/**
 * The six slots of the day. This is the one place they are defined — the day
 * view, week view, editor, and database enum all derive from it, in this order.
 *
 * `defaultTime` is only a starting value for the time picker; nothing enforces
 * it. `tone` maps to the CSS custom properties in globals.css that ramp from
 * morning gold down to night indigo.
 */
export const MEAL_SLOTS = [
  {
    id: "breakfast",
    label: "Breakfast",
    pt: "pequeno-almoço",
    defaultTime: "08:00",
    tone: "var(--slot-1)",
  },
  {
    id: "mid_morning",
    label: "Mid-morning",
    pt: "meio da manhã",
    defaultTime: "10:30",
    tone: "var(--slot-2)",
  },
  {
    id: "lunch",
    label: "Lunch",
    pt: "almoço",
    defaultTime: "13:00",
    tone: "var(--slot-3)",
  },
  {
    id: "afternoon_snack",
    label: "Afternoon snack",
    pt: "lanche",
    defaultTime: "17:00",
    tone: "var(--slot-4)",
  },
  {
    id: "dinner",
    label: "Dinner",
    pt: "jantar",
    defaultTime: "20:00",
    tone: "var(--slot-5)",
  },
  {
    id: "supper",
    label: "Supper",
    pt: "ceia",
    defaultTime: "23:00",
    tone: "var(--slot-6)",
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
