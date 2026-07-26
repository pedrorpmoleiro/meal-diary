import "server-only";

import { query, transaction } from "@/lib/db";
import type { DayString } from "@/lib/dates";
import type { MealSlotId } from "@/lib/slots";

export type MealPlace = "home" | "out";
export type ItemKind = "food" | "drink";

export type MealItem = {
  name: string;
  quantity: number | null;
  unit: string | null;
  kind: ItemKind;
};

export type MealEntry = {
  id: string;
  slot: MealSlotId;
  entryDate: DayString;
  eatenAt: Date;
  place: MealPlace;
  placeName: string | null;
  note: string | null;
  items: MealItem[];
};

type EntryRow = {
  id: string;
  slot: MealSlotId;
  entry_date: string;
  eaten_at: Date;
  place: MealPlace;
  place_name: string | null;
  note: string | null;
  items: MealItem[] | null;
};

// `entry_date` comes back as a Date from node-postgres for `date` columns in
// some configurations and a string in others; normalise to YYYY-MM-DD.
function toDayString(value: string | Date): DayString {
  return typeof value === "string" ? value.slice(0, 10) : value.toISOString().slice(0, 10);
}

function toEntry(row: EntryRow): MealEntry {
  return {
    id: row.id,
    slot: row.slot,
    entryDate: toDayString(row.entry_date),
    eatenAt: new Date(row.eaten_at),
    place: row.place,
    placeName: row.place_name,
    note: row.note,
    items: (row.items ?? []).map((item) => ({
      ...item,
      // numeric() arrives as a string to avoid float precision loss.
      quantity: item.quantity === null ? null : Number(item.quantity),
    })),
  };
}

const ENTRY_SELECT = `
  select
    e.id, e.slot, e.entry_date, e.eaten_at, e.place, e.place_name, e.note,
    coalesce(
      (
        select json_agg(
          json_build_object(
            'name', i.name, 'quantity', i.quantity,
            'unit', i.unit, 'kind', i.kind
          ) order by i.position, i.id
        )
        from meal_item i where i.entry_id = e.id
      ),
      '[]'::json
    ) as items
  from meal_entry e
`;

/** Every entry for one diary day. */
export async function getDay(
  userId: string,
  day: DayString,
): Promise<MealEntry[]> {
  const rows = await query<EntryRow>(
    `${ENTRY_SELECT} where e.user_id = $1 and e.entry_date = $2`,
    [userId, day],
  );
  return rows.map(toEntry);
}

export async function getEntry(
  userId: string,
  day: DayString,
  slot: MealSlotId,
): Promise<MealEntry | null> {
  const rows = await query<EntryRow>(
    `${ENTRY_SELECT} where e.user_id = $1 and e.entry_date = $2 and e.slot = $3`,
    [userId, day, slot],
  );
  return rows[0] ? toEntry(rows[0]) : null;
}

/** Which slots are filled on each of the given days — powers the week view. */
export async function getFilledSlots(
  userId: string,
  days: DayString[],
): Promise<Map<DayString, Set<MealSlotId>>> {
  const rows = await query<{ entry_date: string | Date; slot: MealSlotId }>(
    `select entry_date, slot from meal_entry
     where user_id = $1 and entry_date = any($2::date[])`,
    [userId, days],
  );

  const byDay = new Map<DayString, Set<MealSlotId>>();
  for (const day of days) byDay.set(day, new Set());
  for (const row of rows) {
    byDay.get(toDayString(row.entry_date))?.add(row.slot);
  }
  return byDay;
}

export type RangeSummary = {
  /** Which slots are filled, per day — drives the calendar grid. */
  byDay: Map<DayString, Set<MealSlotId>>;
  mealsLogged: number;
  daysLogged: number;
  ateOut: number;
  atHome: number;
  topItems: { name: string; count: number }[];
};

/**
 * Everything the calendar needs for one date range, in two queries rather than
 * one per day. Aggregated in JS because the grid needs the per-day breakdown
 * anyway, so a GROUP BY would only be counted twice.
 */
export async function getRangeSummary(
  userId: string,
  from: DayString,
  to: DayString,
): Promise<RangeSummary> {
  const [entries, items] = await Promise.all([
    query<{ entry_date: string | Date; slot: MealSlotId; place: MealPlace }>(
      `select entry_date, slot, place from meal_entry
       where user_id = $1 and entry_date between $2 and $3`,
      [userId, from, to],
    ),
    query<{ name: string; n: string }>(
      `select i.name, count(*)::text as n
       from meal_item i
       join meal_entry e on e.id = i.entry_id
       where e.user_id = $1 and e.entry_date between $2 and $3
       group by i.name
       order by count(*) desc, i.name
       limit 3`,
      [userId, from, to],
    ),
  ]);

  const byDay = new Map<DayString, Set<MealSlotId>>();
  let ateOut = 0;

  for (const row of entries) {
    const day = toDayString(row.entry_date);
    const slots = byDay.get(day) ?? new Set<MealSlotId>();
    slots.add(row.slot);
    byDay.set(day, slots);
    if (row.place === "out") ateOut++;
  }

  return {
    byDay,
    mealsLogged: entries.length,
    daysLogged: byDay.size,
    ateOut,
    atHome: entries.length - ateOut,
    topItems: items.map((row) => ({ name: row.name, count: Number(row.n) })),
  };
}

export type SaveEntryInput = {
  day: DayString;
  slot: MealSlotId;
  eatenAt: Date;
  place: MealPlace;
  placeName: string | null;
  note: string | null;
  items: MealItem[];
};

/**
 * Create or replace the entry for one slot on one day. Saving replaces the
 * whole item list, which matches the editor: you edit a meal, you don't append
 * to it.
 */
export async function saveEntry(
  userId: string,
  input: SaveEntryInput,
): Promise<string> {
  return transaction(async (client) => {
    const { rows } = await client.query(
      `insert into meal_entry
         (user_id, entry_date, slot, eaten_at, place, place_name, note)
       values ($1, $2, $3, $4, $5, $6, $7)
       on conflict (user_id, entry_date, slot) do update set
         eaten_at   = excluded.eaten_at,
         place      = excluded.place,
         place_name = excluded.place_name,
         note       = excluded.note,
         updated_at = now()
       returning id`,
      [
        userId,
        input.day,
        input.slot,
        input.eatenAt,
        input.place,
        input.placeName,
        input.note,
      ],
    );

    const entryId = rows[0].id as string;
    await client.query(`delete from meal_item where entry_id = $1`, [entryId]);

    for (const [position, item] of input.items.entries()) {
      await client.query(
        `insert into meal_item (entry_id, name, quantity, unit, kind, position)
         values ($1, $2, $3, $4, $5, $6)`,
        [entryId, item.name, item.quantity, item.unit, item.kind, position],
      );
    }

    return entryId;
  });
}

/** Ownership is enforced in the WHERE clause, not by a prior read. */
export async function deleteEntry(
  userId: string,
  day: DayString,
  slot: MealSlotId,
): Promise<void> {
  await query(
    `delete from meal_entry where user_id = $1 and entry_date = $2 and slot = $3`,
    [userId, day, slot],
  );
}

/**
 * Everything this user has stored, for the GDPR Article 20 export. Deliberately
 * a plain shape rather than the internal row format — it is meant to be
 * readable by the person who asked for it.
 */
export async function exportEntries(userId: string): Promise<MealEntry[]> {
  const rows = await query<EntryRow>(
    `${ENTRY_SELECT} where e.user_id = $1 order by e.entry_date, e.slot`,
    [userId],
  );
  return rows.map(toEntry);
}

/**
 * Erasure (GDPR Article 17).
 *
 * Neon's hosted Better Auth does not expose the `delete-user` endpoint — it
 * returns 404, and the flag that enables it lives on Neon's side, not ours.
 * With Managed Better Auth the `neon_auth` schema is a real schema in this
 * database though, and our role can delete from it, so erasure is a row
 * delete. Everything hangs off that row with ON DELETE CASCADE:
 *
 *   neon_auth.account     (credentials)  -> gone
 *   neon_auth.session     (all sessions) -> gone, so the user is signed out
 *   neon_auth.member      / invitation   -> gone
 *   public.meal_entry     -> gone, and meal_item cascades from that
 *
 * Both statements run in one transaction: if the account row cannot be
 * removed, the diary is rolled back rather than destroyed for nothing. The
 * explicit entry delete also covers the case where migration 0002 was never
 * applied and the cascade to meal_entry does not exist.
 */
export async function deleteAccount(userId: string): Promise<void> {
  await transaction(async (client) => {
    await client.query(`delete from meal_entry where user_id = $1`, [userId]);

    const result = await client.query(
      `delete from neon_auth."user" where id = $1`,
      [userId],
    );

    if (result.rowCount === 0) {
      throw new Error(`No account found to delete for user ${userId}`);
    }
  });
}

/** Item names this user has logged before, most-used first — for autocomplete. */
export async function suggestItems(
  userId: string,
  limit = 60,
): Promise<{ name: string; unit: string | null; kind: ItemKind }[]> {
  return query(
    `select i.name,
            mode() within group (order by i.unit) as unit,
            mode() within group (order by i.kind) as kind
     from meal_item i
     join meal_entry e on e.id = i.entry_id
     where e.user_id = $1
     group by i.name
     order by count(*) desc, max(e.entry_date) desc
     limit $2`,
    [userId, limit],
  );
}

/**
 * The most frequent past versions of one slot, for the "you often have…" strip.
 * Grouped by the exact item list so "coffee + toast" and "coffee" stay distinct.
 */
export async function frequentEntriesForSlot(
  userId: string,
  slot: MealSlotId,
  limit = 3,
): Promise<{ items: MealItem[]; timesLogged: number }[]> {
  const rows = await query<{ items: MealItem[]; times_logged: string }>(
    // jsonb, not json: only jsonb has the equality operator the outer
    // GROUP BY needs to collapse identical meals together.
    `with entry_items as (
       select e.id,
              coalesce(
                jsonb_agg(
                  jsonb_build_object(
                    'name', i.name, 'quantity', i.quantity,
                    'unit', i.unit, 'kind', i.kind
                  ) order by i.position, i.id
                ) filter (where i.id is not null),
                '[]'::jsonb
              ) as items
       from meal_entry e
       left join meal_item i on i.entry_id = e.id
       where e.user_id = $1 and e.slot = $2
       group by e.id
     )
     select items, count(*)::text as times_logged
     from entry_items
     where items <> '[]'::jsonb
     group by items
     order by count(*) desc
     limit $3`,
    [userId, slot, limit],
  );

  return rows.map((row) => ({
    items: row.items.map((item) => ({
      ...item,
      quantity: item.quantity === null ? null : Number(item.quantity),
    })),
    timesLogged: Number(row.times_logged),
  }));
}
