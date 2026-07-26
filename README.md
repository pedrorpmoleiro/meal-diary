# Ceia

**A diary for the six-meal day.**

Most food apps give you three meals and a bucket called "snacks", then optimise
for calories. Ceia models the day as it is actually eaten — six named slots,
from breakfast through to the last small thing before bed — and records what you
ate, when, and whether you were home or out. No calorie counting, no scoring,
no streaks to break.

*Ceia* is Portuguese for **supper**: the sixth slot, and the one no other
tracker bothers to model.

| Slot | | Default time |
| --- | --- | --- |
| Breakfast | pequeno-almoço | 08:00 |
| Mid-morning | meio da manhã | 10:30 |
| Lunch | almoço | 13:00 |
| Afternoon snack | lanche | 17:00 |
| Dinner | jantar | 20:00 |
| Supper | ceia | 23:00 |

## Stack

- **Next.js 16** (App Router, Turbopack) with **React 19**
- **Tailwind v4** — configured entirely in CSS, no `tailwind.config.js`
- **Neon Postgres** via `@neondatabase/serverless`
- **Neon Auth** (Managed Better Auth) via `@neondatabase/auth`
- **Bun** as runtime, package manager, and test runner

## Getting started

```bash
bun install
cp .env.example .env   # then fill it in
bun run db:migrate
bun run dev
```

### Environment

| Variable | Where it comes from |
| --- | --- |
| `DATABASE_URL` | Neon dashboard → your project → Connection string (pooled) |
| `NEON_AUTH_BASE_URL` | Neon dashboard → your project → Auth tab |
| `NEON_AUTH_COOKIE_SECRET` | `openssl rand -base64 32` — must be 32+ characters |
| `NEXT_PUBLIC_SITE_URL` | Optional; only used to build absolute URLs for social cards |

The database role needs `CREATE` on the `public` schema. Note that schema
privileges are **per-database** — granting them while connected to `neondb`
does nothing for a database named something else.

### Migrations

```bash
bun run db:migrate
```

Applies `db/migrations/*.sql` in filename order, once each, tracked in a
`_migration` table. Re-running is a no-op.

`0002_neon_auth_fk.sql` adds the foreign key to `neon_auth."user"` and requires
Neon Auth to be enabled on the project first. Everything works without it; the
constraint buys referential integrity, not functionality.

## Checks

```bash
bun run check
```

Runs lint, typecheck, and tests. Or individually: `bun run lint`,
`bun run typecheck`, `bun test`.

The same checks run on every pull request via
[`.github/workflows/ci.yml`](.github/workflows/ci.yml), plus a production build
against placeholder environment variables — deliberately fake rather than
repository secrets, so the workflow also runs on pull requests from forks.

Tests cover the pure logic that is easiest to get quietly wrong, and each bug
found in review has a test standing over it:

| Area | Guards against |
| --- | --- |
| `lib/dates.test.ts` | DST gaps, half-hour zones, leap years, month-grid invariants |
| `lib/entry-input.test.ts` | `NaN` quantities from half-typed input, autocomplete overwriting a unit you typed |
| `lib/proxy-rules.test.ts` | the proxy redirecting Server Action POSTs, which made saving fail silently |
| `lib/theme.test.ts` | colour tokens regressing below WCAG AA, measured from `globals.css` |
| `lib/i18n.test.ts` | a key left as English, an empty string, a formatter dropping its arguments |

Anything needing a database or a browser is not covered here; those were
verified by hand and are noted in the pull requests.

## How it fits together

```
app/
  page.tsx              landing, or redirect to today when signed in
  day/[date]/           the day view — six slots on a vertical meridian
  day/[date]/[slot]/    the editor, plus its server actions
  week/                 last 7 days at a glance
  auth/                 sign-in and sign-up
  api/auth/[...path]/   Neon Auth handler
lib/
  dal.ts                requireUser() — the authorization boundary
  queries.ts            all SQL; every query is scoped by user_id
  slots.ts              the six slots, single source of truth
  dates.ts              local-day arithmetic
proxy.ts                optimistic redirect for signed-out visitors
db/migrations/          schema
```

### Two things worth knowing before you change anything

**Authorization lives in `lib/dal.ts`, not in `proxy.ts`.** Server Actions are
reachable by direct POST, and a matcher change can silently drop proxy
coverage, so `requireUser()` is called by every page and every action, and
every query filters on `user_id` in SQL.

`proxy.ts` also deliberately ignores non-`GET` requests. A Server Action POSTs
to the page's own URL; redirecting one sends the mutation to the sign-in page
(a 307 preserves the method) and the client receives HTML where it expected an
action result.

**Account deletion does not go through the auth SDK.** Neon's hosted Better
Auth does not expose `delete-user` — the endpoint 404s, and the flag that
enables it lives on Neon's side. With Managed Better Auth the `neon_auth`
schema is a real schema in our own database, so `deleteAccount()` in
`lib/queries.ts` deletes the `neon_auth."user"` row directly and lets the
existing cascades take credentials, sessions, memberships and the whole diary
with it. The user's password is re-checked via `signIn.email` first, and both
statements run in one transaction so a failure destroys nothing. If Neon ever
enables the endpoint, this can go back to `auth.deleteUser()`.

**Diary dates are the user's local dates.** `entry_date` is a `date`, not
derived from `eaten_at`, so a supper logged at 01:00 still belongs to the
evening it belonged to. The browser's IANA timezone is stored in a `tz` cookie
and read server-side; without it everything falls back to UTC.

## Known limitations

- One entry per slot per day, enforced by a unique index. This is what makes
  the day view six editable cards rather than an append-only stream — but it
  means you cannot log two lunches.
- Email and password only. Neon Auth supports social sign-in; it is not wired up.
- No photos, no calories, no macros. Deliberate.

## Licence

GPL-2.0 — see [LICENSE](LICENSE).
