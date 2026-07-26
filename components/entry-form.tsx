"use client";

import { useActionState, useId, useState } from "react";

import {
  deleteEntryAction,
  saveEntryAction,
  type EntryFormState,
} from "@/app/day/[date]/[slot]/actions";
import { dictionary, type Locale } from "@/lib/i18n";
import type { ItemKind, MealItem } from "@/lib/queries";

/**
 * Quantity is held as raw text, not a number: mid-typing values like "1." or
 * "1,5" are not yet numbers, and coercing them produces NaN in the input.
 * The action parses and validates it server-side.
 */
type Row = {
  key: string;
  name: string;
  quantity: string;
  unit: string;
  kind: ItemKind;
  /** Set once the user edits the unit, so autocomplete stops overwriting it. */
  unitTouched: boolean;
};

let rowCounter = 0;
const newRow = (item?: Partial<MealItem>): Row => ({
  key: `row-${rowCounter++}`,
  name: item?.name ?? "",
  quantity: item?.quantity == null ? "" : String(item.quantity),
  unit: item?.unit ?? "",
  kind: item?.kind ?? "food",
  unitTouched: Boolean(item?.unit),
});

// Deliberately sets no width: `w-full` here would win the cascade over the
// `w-20` / `w-24` sizings below, since Tailwind orders by utility, not by the
// order classes appear in the attribute.
const field =
  "rounded-lg border border-rule bg-ground-raised px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-ink-faint focus:outline-2 focus:outline-offset-1 focus:outline-accent";

export function EntryForm({
  day,
  slot,
  slotLabel,
  defaultTime,
  initial,
  suggestions,
  frequent,
  locale,
}: {
  day: string;
  slot: string;
  slotLabel: string;
  defaultTime: string;
  initial: {
    time: string;
    place: "home" | "out";
    placeName: string | null;
    note: string | null;
    items: MealItem[];
  } | null;
  suggestions: { name: string; unit: string | null; kind: ItemKind }[];
  frequent: { items: MealItem[]; timesLogged: number }[];
  locale: Locale;
}) {
  const t = dictionary(locale);
  const [state, formAction, pending] = useActionState<EntryFormState, FormData>(
    saveEntryAction,
    undefined,
  );

  const [rows, setRows] = useState<Row[]>(() =>
    initial && initial.items.length > 0
      ? initial.items.map((item) => newRow(item))
      : [newRow()],
  );
  const [place, setPlace] = useState<"home" | "out">(initial?.place ?? "home");
  const listId = useId();

  const update = (key: string, patch: Partial<Row>) =>
    setRows((current) =>
      current.map((row) => (row.key === key ? { ...row, ...patch } : row)),
    );

  /**
   * Typing a known item name adopts the unit and kind used last time — but
   * never overwrites a unit the user has already edited themselves.
   */
  const adoptSuggestion = (key: string, name: string) => {
    setRows((current) =>
      current.map((row) => {
        if (row.key !== key) return row;

        const match = suggestions.find(
          (s) => s.name.toLowerCase() === name.trim().toLowerCase(),
        );
        if (!match) return { ...row, name };

        return {
          ...row,
          name,
          kind: match.kind,
          unit: row.unitTouched ? row.unit : (match.unit ?? ""),
        };
      }),
    );
  };

  return (
    <form action={formAction} className="mt-8 space-y-7">
      <input type="hidden" name="day" value={day} />
      <input type="hidden" name="slot" value={slot} />

      <datalist id={listId}>
        {suggestions.map((s) => (
          <option key={s.name} value={s.name} />
        ))}
      </datalist>

      {frequent.length > 0 && (
        <section>
          <h2 className="text-xs uppercase tracking-widest text-ink-faint">
            {t.youOftenHave}
          </h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {frequent.map((preset, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setRows(preset.items.map((item) => newRow(item)))}
                className="rounded-full border border-rule px-3 py-1.5 text-left text-xs text-ink-muted transition-colors hover:border-ink-faint hover:text-ink"
              >
                {preset.items.map((item) => item.name).join(", ")}
                <span className="tnum ml-2 text-ink-faint">
                  ×{preset.timesLogged}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="text-xs uppercase tracking-widest text-ink-faint">
          {t.foodAndDrink}
        </h2>

        <ul className="mt-3 space-y-3">
          {rows.map((row) => (
            <li key={row.key} className="flex gap-2">
              {/* min-w-0: a flex child defaults to min-width:auto and will not
                  shrink below its content's intrinsic width, which pushed this
                  row ~90px past the viewport on a 375px phone. */}
              <div className="min-w-0 flex-1 space-y-2">
                <input
                  name="item-name"
                  value={row.name}
                  onChange={(e) => adoptSuggestion(row.key, e.target.value)}
                  list={listId}
                  placeholder={t.itemPlaceholder}
                  autoComplete="off"
                  className={`${field} w-full`}
                  aria-label={t.item}
                />
                <div className="flex gap-2">
                  <input
                    name="item-quantity"
                    value={row.quantity}
                    onChange={(e) =>
                      update(row.key, { quantity: e.target.value })
                    }
                    inputMode="decimal"
                    placeholder={t.qty}
                    className={`${field} tnum w-20`}
                    aria-label={t.quantity}
                  />
                  <input
                    name="item-unit"
                    value={row.unit}
                    onChange={(e) =>
                      update(row.key, { unit: e.target.value, unitTouched: true })
                    }
                    placeholder={t.unitPlaceholder}
                    className={`${field} min-w-0 flex-1`}
                    aria-label={t.unit}
                  />
                  <select
                    name="item-kind"
                    value={row.kind}
                    onChange={(e) =>
                      update(row.key, { kind: e.target.value as ItemKind })
                    }
                    className={`${field} w-24`}
                    aria-label={t.foodOrDrink}
                  >
                    <option value="food">{t.food}</option>
                    <option value="drink">{t.drink}</option>
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  setRows((current) =>
                    current.length === 1
                      ? [newRow()]
                      : current.filter((r) => r.key !== row.key),
                  )
                }
                className="mt-1 size-8 shrink-0 self-start rounded-full text-ink-faint transition-colors hover:bg-accent-soft hover:text-danger"
                aria-label={t.removeItem(row.name || t.itemFallback)}
              >
                ×
              </button>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={() => setRows((current) => [...current, newRow()])}
          className="mt-3 text-sm text-ink-muted underline underline-offset-4 hover:text-ink"
        >
          {t.addAnother}
        </button>
      </section>

      <section className="space-y-3">
        <div className="flex items-center gap-3">
          <label
            htmlFor="time"
            className="w-20 shrink-0 text-xs uppercase tracking-widest text-ink-faint"
          >
            {t.time}
          </label>
          <input
            id="time"
            name="time"
            type="time"
            defaultValue={initial?.time ?? defaultTime}
            required
            className={`${field} tnum w-32`}
          />
        </div>

        <div className="flex items-center gap-3">
          <span className="w-20 shrink-0 text-xs uppercase tracking-widest text-ink-faint">
            {t.where}
          </span>
          <input type="hidden" name="place" value={place} />
          <div className="inline-flex rounded-lg border border-rule p-0.5">
            {(["home", "out"] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setPlace(option)}
                aria-pressed={place === option}
                className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
                  place === option
                    ? "bg-ink text-ground"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                {option === "home" ? t.atHome : t.eatingOut}
              </button>
            ))}
          </div>
        </div>

        {place === "out" && (
          <div className="flex items-center gap-3">
            <label
              htmlFor="place-name"
              className="w-20 shrink-0 text-xs uppercase tracking-widest text-ink-faint"
            >
              {t.place}
            </label>
            <input
              id="place-name"
              name="place-name"
              defaultValue={initial?.placeName ?? ""}
              placeholder={t.placePlaceholder}
              className={`${field} w-full`}
            />
          </div>
        )}

        <div className="flex gap-3">
          <label
            htmlFor="note"
            className="w-20 shrink-0 pt-2 text-xs uppercase tracking-widest text-ink-faint"
          >
            {t.note}
          </label>
          <textarea
            id="note"
            name="note"
            defaultValue={initial?.note ?? ""}
            rows={2}
            placeholder={t.optional}
            className={`${field} w-full`}
          />
        </div>
      </section>

      {state?.error && (
        <p role="alert" className="text-sm text-danger">
          {state.error}
        </p>
      )}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="flex-1 rounded-lg bg-ink px-4 py-2.5 text-sm font-medium text-ground transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {pending ? t.saving : t.saveMeal(slotLabel)}
        </button>

        {initial && (
          // Shares the form so `day` and `slot` come along; no nested <form>.
          <button
            type="submit"
            formAction={deleteEntryAction}
            formNoValidate
            className="rounded-lg border border-rule px-4 py-2.5 text-sm text-ink-muted transition-colors hover:border-danger hover:text-danger"
          >
            {t.delete}
          </button>
        )}
      </div>
    </form>
  );
}
