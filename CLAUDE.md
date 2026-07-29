# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

Ceia is a meal diary built around six named slots a day (breakfast, mid-morning,
lunch, afternoon snack, dinner, supper). Next.js 16 App Router, React 19,
Tailwind v4, Neon Postgres, Neon Auth, Bun.

## Commands

```bash
bun run dev              # dev server
bun run check            # lint + typecheck + test — run before pushing
bun run db:migrate       # apply db/migrations/*.sql, idempotent
```

Individually: `bun run lint`, `bun run typecheck`, `bun test`.

```bash
bun test lib/dates.test.ts          # one file
bun test -t "spring-forward"        # one test by name
bunx next typegen                   # regenerate route types after adding a route
```

`bunx next typegen` matters: `PageProps<'/day/[date]'>` and friends are
generated, and `typecheck` fails on a new route until you run it. CI runs it
explicitly for the same reason.

`next lint` no longer exists in Next 16 — `lint` calls `eslint` directly.
`eslint` is pinned to `^9`; ESLint 10 breaks `eslint-plugin-react`.

## Authorization — the part to get right

**`requireUser()` in `lib/dal.ts` is the security boundary.** It is called by
every page and every Server Action. `proxy.ts` is an *optimistic* redirect
only: Server Actions are reachable by direct POST, and a matcher change can
silently drop coverage.

`proxy.ts` deliberately gates **GET only** (`lib/proxy-rules.ts`). A Server
Action POSTs to the page's own URL; redirecting one sends the mutation to the
sign-in page — a 307 preserves the method — and the client gets HTML where it
expected an action result. This was a real bug once; don't undo it.

**No route, form or action accepts an identifier.** Identity comes from
`session.user.id`, and every query in `lib/queries.ts` filters on `user_id` in
SQL. `deleteEntry` takes `(userId, day, slot)`, not an entry id. Keep it that
way — it is what makes IDOR structurally impossible here.

`app/api/auth/[...path]` is **allowlisted** (`lib/auth/api-allowlist.ts`). The
catch-all otherwise proxies ~40 Neon Auth endpoints, two of which leak: session
endpoints hand tokens to page scripts, and `sign-up/email` is a user-enumeration
oracle. All auth happens in Server Actions via the server SDK, which talks to
Neon directly and never passes through that route.

## Neon Auth constraints discovered the hard way

- **Account deletion does not use the SDK.** Neon does not expose
  `delete-user` (404). `deleteAccount()` in `lib/queries.ts` deletes the
  `neon_auth."user"` row instead and lets existing cascades take credentials,
  sessions and the whole diary. Both statements run in one transaction so a
  failure destroys nothing.
- **Password reset must use a relative `redirectTo`** (`/auth/reset`). Absolute
  URLs are checked against the trusted origins configured on Neon's side.
- **Trusted origins are matched by exact string equality** against the browser's
  `Origin`, which never has a trailing slash. A trailing slash in the Neon
  console silently breaks login with "invalid origin".
- `neon_auth` is a real schema in the same database, so it can be inspected and
  joined with SQL.

## Dates are the user's local dates

`entry_date` is a `date`, not derived from `eaten_at` — a supper logged at 01:00
still belongs to the evening it belonged to. The browser's IANA zone is stored
in a `tz` cookie and read server-side; without it everything falls back to UTC.

All day arithmetic lives in `lib/dates.ts` and is unit-tested (DST gaps,
half-hour zones, month-grid invariants). Use it rather than `Date` maths.

`meal_entry` has a unique index on `(user_id, entry_date, slot)`: one entry per
slot per day. That is what makes the day view six editable cards instead of a
stream — and it means you cannot log two lunches.

## Preferences are cookies, read on the server

Theme, locale and timezone live in cookies and are read in the root layout
(`lib/preferences.ts`), so the correct palette and language are in the first
byte of HTML. The trade-off is that most routes are dynamic; that is intended,
not an oversight. The usual localStorage-plus-inline-script alternative would
need a CSP exemption and still flashes.

## CSP

`proxy.ts` emits a per-request nonce so `script-src` avoids `'unsafe-inline'`.
`style-src` keeps it, because the meridian colours slot dots with inline `style`
attributes and a nonce cannot authorise an attribute.

## i18n

`lib/i18n.ts` is one flat object per locale. `pt` is typed as `typeof en`, so a
missing or misspelt key is a type error. `en` is deliberately **not** `as const`
— that would make every value a literal type no translation could satisfy.

## Styling gotchas that have bitten

- **Tailwind orders by utility, not by class-attribute order.** A shared class
  string containing `w-full` beats a `w-20` written later on the element. Shared
  field styles therefore set no width.
- **A flex child defaults to `min-width: auto`** and will not shrink below its
  content's intrinsic width. `min-w-0` on the wrapper is what keeps the meal
  editor inside a 375px phone.
- **Form controls must compute to ≥16px on phones** (`text-base sm:text-sm`).
  iOS zooms the viewport on focus below that. Do not "fix" it with
  `maximum-scale` or `user-scalable=no` — that disables pinch-zoom for everyone.
- **Do not wrap an icon and label in a `<span>` inside a button.** It leaves the
  button with no accessible name. Put both directly in the button. This has
  regressed twice.
- The dark palette is written twice in `globals.css` — once under
  `prefers-color-scheme` and once under `[data-theme="dark"]`. CSS cannot share
  a declaration block between the two; keep them in step.

## Legal pages

`lib/legal.ts` holds the controller identity and governing law rendered into
`/privacy` and `/terms`. `address` is optional and omitted when empty. These are
drafts written against the GDPR, not reviewed by a lawyer.
