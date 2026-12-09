# CLAUDE.md

Project working rules. Read this at the start of every
session.

## Mission

A travel companion for someone who doesn't speak the
local language. Pulled out in a specific situation, it
gives exactly the words needed to get through it.

- Not a way to learn the language (no lessons, streaks,
  drills, progress).
- Not a stock phrasebook.

Test for any feature or change: does this hand someone
the exact words for the moment they're in? If not,
raise it with me before building.

## Source of truth

SPEC.md is the source of truth for this project. Read
it before starting any task. If something in SPEC.md
is ambiguous or conflicts with what you find in the
code, ask me rather than guessing.

## Ground rules

- Build one milestone at a time (see SPEC.md section
  10). Do not begin the next milestone until I
  explicitly say so.
- Present a plan and get my approval before writing
  code for a new milestone.
- Ask before adding any dependency not listed in
  SPEC.md.
- Never hardcode the app name. Import it from
  src/lib/brand.ts.
- Never hardcode a locale, region, or country. Locale
  is always a parameter.
- Category slugs are lowercase English and permanent.
  Display labels are localized separately.
- No API keys in client-side code. All model calls go
  through server route handlers.
- Use lucide-react for icons. Never use emoji as UI
  icons.

## Build log

After completing each task — not each file edit, each
completed unit of work — append an entry to
BUILDLOG.md at the repo root. Create the file if it
doesn't exist. Never rewrite or delete existing
entries; only append.

Entry format:

### [YYYY-MM-DD HH:MM] <short description of the task>
- **Milestone:** M0 / M1 / M2 / M3 / M4 / M5 / M6
- **Files:** created / modified / deleted
- **Decisions:** anything I chose that SPEC.md did not
  specify, and why
- **Deviations:** anything I did that contradicts
  SPEC.md, and why
- **Incomplete:** anything stubbed, mocked, hardcoded,
  or left as a TODO
- **Open questions:** anything a human should confirm

Be blunt in Deviations and Incomplete. A log that says
everything went fine is worthless. If you hardcoded a
value to get moving, say so. If you skipped error
handling, say so.

Commit BUILDLOG.md together with the work it
describes.

## Commands

- `npm run dev` — dev server on http://localhost:3000
- `npm run build` — production build
- `npm run lint` — ESLint (flat config,
  `eslint-config-next`)
- `npm run typecheck` — `next typegen` then
  `tsc --noEmit`. Run this after touching typed routes;
  typegen writes the `LayoutProps` / `PageProps`
  globals that layout.tsx and the `[category]` page
  rely on.

No test runner is configured. Env vars are listed in
`.env.example`: `ANTHROPIC_API_KEY` (M2), `DATABASE_URL`,
`NEON_AUTH_BASE_URL`, `NEON_AUTH_COOKIE_SECRET` (M3).

Data scripts: `node scripts/build-phrase-seed.mjs` writes
`db/seed/phrases.sql` from `data/phrases/*.csv`;
`node scripts/export-phrase-snapshot.mjs` writes the
bundled `src/lib/phrases.snapshot.json` (from Neon, or
`--from-csv`). Migrations live in `db/migrations/`.

Stack: Next.js 16 (App Router, React 19), Tailwind CSS
v4 (CSS-first, no `tailwind.config`), TypeScript.
Deploys to Vercel; `vercel.json` pins
`framework: nextjs`.

## Architecture

M0–M6 shipped. M8 (companion pass, SPEC.md §14) is in
progress, one phase at a time. M7 (menu scan) is a
proposal only.

### The one-file rules, and where they resolve

- **Brand:** `src/lib/brand.ts` exports `brand.name`,
  `.tagline`, `.defaultLocale` (`es-419`). `layout.tsx`
  reads it for `<title>`. `viewport.themeColor` in
  layout.tsx and `theme_color` in manifest.ts duplicate
  `--bg-main` (`#FDF9ED`, cream since Dec 2026) because
  Next needs a static literal — keep them in step. The
  app icons hardcode navy `#1A1856` / stone `#F2F1EA`,
  mirroring `--bg-dark` / `--text-inverse`, for the same
  reason.
- **Categories:** `src/lib/categories.ts` —
  `CATEGORIES` tuple is canonical and permanent.
  `VISIBLE_CATEGORIES` drops `general` (the model's
  fallback bucket, no home tile). `isCategory()` guards
  the `[category]` route.
- **Labels:** `src/lib/labels.ts` — localized display
  strings keyed by slug then locale. Never key logic
  off these.
- **Phrases:** `src/lib/phrases.ts` — reads the bundled
  `phrases.snapshot.json` (300 rows, 3 locales) and shows
  the es-419 rows that have a pronunciation: all 106
  since M8 (98 in the visible categories, 8 `general`
  essentials). `src/lib/types.ts` `Phrase` requires
  `locale` on every record. Keep the snapshot out of
  client bundles: only server code imports `phrases.ts`.
- **Phrase data:** three folders, one CSV per locale:
  `data/phrases` (the phrases), `data/replies` (likely
  replies), `data/slots` (fill-in-the-blank options).
  After editing any of them run, in order,
  `node scripts/export-phrase-snapshot.mjs --from-csv`,
  `node scripts/build-phrase-seed.mjs` and
  `node scripts/build-review-doc.mjs`. The scripts fail
  on a reply or option that names a missing phrase.
- **Fill-in-the-blank:** a phrase whose four text fields
  each contain `{slot}` is a template (`src/lib/slot.ts`,
  `SlotSentence.tsx`). Never assemble Spanish from parts:
  each option is the whole fragment for its own template,
  article and preposition included.
- **Likely replies:** `Phrase.replies`, shown by
  `LikelyReplies.tsx`. Presets carry authored ones; the
  model returns them for translations and trip packs.
  `saved_phrases.replies` is an optional column in
  `sync/server.ts`, used only if the database has it.
- **Moments:** `src/lib/moments.ts` — the sub-groups
  within a category ("Ordering", "Paying"), slugs unique
  per category. Never call them "situations": the CSV's
  category column already has that name.
- **Draft text:** authored rows carry `review` in the
  CSV. `src/lib/review.ts` decides which draft phrases
  show the "still a draft" marker (`DraftNotice.tsx`).
  `node scripts/build-review-doc.mjs` rebuilds
  `docs/review/spanish-review.md` for the fluent-speaker
  review; rerun it whenever the CSVs change.
- **User data (M3):** writes go to IndexedDB first
  (`src/lib/local/`), queued in an outbox, synced by
  `src/lib/sync/engine.ts` ↔ `/api/sync`
  (`src/lib/sync/server.ts`). Every user-table query
  goes through `requireUser()` and filters on its id.
  Postgres column `natural_text` aliases to `natural`
  (`natural` is a reserved word).
- **Onboarding:** `/welcome` (`OnboardingFlow.tsx`), one
  question per screen: trip (destination + month),
  speaker gender, Spanish level, optional account.
  `OnboardingGate` on Home redirects first-time visitors;
  the done flag is in localStorage (`src/lib/onboarding.ts`)
  so sign-out doesn't re-trigger it. Destination, month and
  comfort are written to IndexedDB settings and synced to
  `user_settings` (migration 002) by
  `src/lib/sync/settings.ts`: on sign-in, server wins per
  field when set, else the device's value is uploaded.
  Countries come from `src/lib/destinations.ts`, keyed by
  locale.
- `src/lib/categoryMeta.ts` — icon + lead copy per
  category. Category pages open with a typographic
  header (`CategoryHeader.tsx`); the gradient banner went
  in the Dec 2026 pass, whose Figma hides it.
- **Home feature card:** `YourTripCard.tsx` — the
  traveller's show cards and latest trip-pack phrases,
  from IndexedDB (SPEC.md §14). It replaced the daily
  phrase; do not bring that back (see Mission).
- **Showing a phrase:** `ShowSurface.tsx` is the dark
  full-screen surface. `ShowMode.tsx` feeds it a show
  card at `/cards/[id]`; `ShowPhraseOverlay.tsx` feeds it
  any phrase in a `<dialog>`, opened by `ShowTrigger.tsx`.
  On a phrase card the Spanish is the trigger and an
  expand glyph sits in the footer row (`variant="plain"`
  + `variant="glyph"`).
- **Phrase card:** `PhraseCard.tsx` follows the Dec 2026
  Figma (SPEC.md §5 "Phrase card"). "You could also say"
  shows only `literal` today; authored alternatives are a
  proposal (`docs/proposals/phrase-alternatives.md`).
- **Pronunciation switch:** `src/lib/showPronunciation.ts`
  (localStorage + `useSyncExternalStore`, default off,
  server snapshot off) and `PronunciationControl.tsx` in
  the nav drawer. Every place that renders a
  pronunciation guide reads it.
- **Nav drawer:** portalled to `<body>`. The header's
  `backdrop-blur` makes it the containing block for
  fixed descendants, which clipped the drawer to 62px.
- **Traveller:** `src/lib/traveller.ts` — speaker gender
  plus the onboarding answers, sent with every model
  call and validated server-side by `parseTraveller()`.

### Design tokens — two vocabularies on purpose

`src/app/globals.css` defines SPEC.md §5 tokens under
their exact spec names in `:root` (`--bg-main`,
`--text-muted`, `--border-brand`, …) — that's the
contract. `@theme inline` then re-exports them under
short Tailwind utility names (`bg-canvas`, `text-ink`,
`border-hairline`, `border-blush`) because the spec's
`--text-*` colour names collide with Tailwind v4's
`--text-*` font-size namespace.

Footguns already paid for (see BUILDLOG.md):

- `--border-brand` → `border-blush`, NOT `border-brand`
  (which resolves to `--brand`; same indigo today, but
  the two are allowed to diverge).
- Cards use `rounded-card` (24px), category tiles
  `rounded-tile` (18px), the translate input
  `rounded-field` (20px), images `rounded-image` (24px),
  the "You could also say" boxes `rounded-box` (3px)
  with `border-mist` (lavender `#DDDCF1`).
- `font-display` is Cormorant Garamond, upright (the
  Fraunces italic utility override is gone). Show mode's
  Spanish is bold sans at an explicit 36px floor in
  `ShowSurface.tsx`, not `text-display`, whose 40px
  leading suits one-line serif titles only.
- `shadow-soft` is an `@utility`, not a theme token
  (token form self-references).
- `src/lib/utils.ts` `cn()` extends `tailwind-merge`
  with the type scale (`text-lead`, `text-eyebrow`, …)
  as a font-size group. Without it,
  `cn("text-eyebrow", "text-brand")` silently drops
  `text-eyebrow`. Use `cn()` for any class string
  mixing a type token with a colour.
- `useSpeech.ts` uses `useSyncExternalStore` and gates
  the speak button on `voices.length > 0` (not just API
  presence); voice preference favours `es-*` Latin
  American over `es-ES`.
