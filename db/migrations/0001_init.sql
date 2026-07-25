-- Ceia — initial schema.
--
-- Auth tables live in the `neon_auth` schema and are managed by Neon Auth.
-- Everything here lives in `public`.
--
-- `user_id` is the neon_auth."user"(id) uuid, but the foreign key itself is in
-- 0002 — that schema only exists once Neon Auth is enabled on the project, and
-- this migration must be runnable before then.

create type meal_slot as enum (
  'breakfast',
  'mid_morning',
  'lunch',
  'afternoon_snack',
  'dinner',
  'supper'
);

create type meal_place as enum ('home', 'out');

create type item_kind as enum ('food', 'drink');

create table meal_entry (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null,
  -- The diary day this belongs to, in the user's own timezone. Deliberately a
  -- `date` and not derived from eaten_at: a supper at 01:00 still belongs to
  -- the previous day if that is how the user filed it.
  entry_date  date not null,
  slot        meal_slot not null,
  eaten_at    timestamptz not null,
  place       meal_place not null default 'home',
  place_name  text,
  note        text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),

  constraint meal_entry_place_name_only_when_out
    check (place_name is null or place = 'out')
);

-- One entry per slot per day: the day view shows six cards, and saving a slot
-- replaces it rather than appending a second breakfast.
create unique index meal_entry_user_date_slot_key
  on meal_entry (user_id, entry_date, slot);

create index meal_entry_user_date_idx
  on meal_entry (user_id, entry_date desc);

create table meal_item (
  id        uuid primary key default gen_random_uuid(),
  entry_id  uuid not null references meal_entry(id) on delete cascade,
  name      text not null,
  -- Both nullable: "a coffee" is a complete log.
  quantity  numeric(10, 2),
  unit      text,
  kind      item_kind not null default 'food',
  position  int not null default 0,

  constraint meal_item_name_not_blank check (length(btrim(name)) > 0),
  constraint meal_item_quantity_positive check (quantity is null or quantity > 0)
);

create index meal_item_entry_idx on meal_item (entry_id, position);
