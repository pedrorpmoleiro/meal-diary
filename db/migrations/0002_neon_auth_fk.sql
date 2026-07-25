-- Ties diary entries to Neon Auth accounts, so deleting an account takes its
-- diary with it.
--
-- Run this only after Neon Auth is enabled on the project — it needs the
-- `neon_auth` schema to exist. Everything in the app works without it; the
-- constraint buys referential integrity, not functionality.

alter table meal_entry
  add constraint meal_entry_user_fk
  foreign key (user_id) references neon_auth."user"(id) on delete cascade;
