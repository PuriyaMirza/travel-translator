# BUILDLOG.md

Append-only. Entries are never rewritten or deleted — see CLAUDE.md.

---

### [2026-08-20 20:51] M0: scaffold, brand module, design tokens, header
- **Milestone:** M0
- **Files:** created — `package.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `postcss.config.mjs`, `vercel.json`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`, `src/components/Header.tsx`, `src/lib/brand.ts`, `src/lib/utils.ts`; rewrote `README.md`.
- **Decisions:**
  - Display font is EB Garamond — continuity with the reference repo's font pairing, over the alternatives considered (Playfair Display, a geometric sans in caps).
  - Header renders only the wordmark in M0. The hamburger and avatar slots are held open by the grid but empty — a hamburger with no menu and an avatar with no account are buttons that do nothing.
  - `rounded-card` (32px) and `rounded-image` (24px) added as named radius utilities because Tailwind v4's built-in `rounded-3xl` is 24px, not the 32px SPEC.md §5 calls for — confirmed against the emitted CSS (`--radius-3xl: 1.5rem`). Honoured the number, not the utility name.
  - `shadow-soft` implemented via `@utility` rather than as a `--shadow-*` theme token — as a token it collided with the `:root` variable of the same name and emitted a circular `--shadow-soft: var(--shadow-soft)`, which only resolved by accident of source order.
  - Tailwind's `@theme inline` renames every colour token to a short semantic name (`bg-canvas`, `text-ink`, `border-hairline`, `border-blush`, …) because SPEC.md §5's `--text-*` colour vocabulary collides head-on with Tailwind v4's own `--text-*` font-size namespace. `--border-brand` maps to `border-blush` specifically, not `border-brand` — a literal `border-brand` utility would resolve to crimson rather than the token's actual pale pink.
  - The first Vercel deployment **failed**: `Error: No Output Directory named "public" found after the Build completed.` The Vercel project had been created while `main` held only `README.md` and `SPEC.md`, so with no `package.json` to detect, framework auto-detection fell back to the "Other" preset (confirmed via the project API: `framework` was `null`). Fixed by pinning `{"framework": "nextjs"}` in `vercel.json` rather than in Vercel project settings, so the fix lives in version control and survives the project being recreated.
  - `src/lib/categories.ts` was deliberately **not** built in M0, even though SPEC.md §2 rule 3 reads as foundational — M0 is scoped as "nothing else" and that was followed literally rather than pulled forward.
- **Deviations:** none from SPEC.md's M0 scope.
- **Incomplete:** No categories, phrases, translation, or auth — all out of scope for M0.
- **Open questions:** none outstanding for M0 itself.

---

### [2026-08-20 21:21] M1: static phrasebook
- **Milestone:** M1
- **Files:** created — `src/lib/categories.ts`, `src/lib/labels.ts`, `src/lib/types.ts`, `src/lib/phrases.ts`, `src/lib/categoryMeta.ts`, `src/lib/dailyPhrase.ts`, `src/lib/useSpeech.ts`, `src/components/Eyebrow.tsx`, `src/components/SpeakButton.tsx`, `src/components/PhraseCard.tsx`, `src/components/CategoryGrid.tsx`, `src/components/CategoryBanner.tsx`, `src/components/DailyPhraseCard.tsx`, `src/components/NavDrawer.tsx`, `src/app/phrasebook/[category]/page.tsx`, `src/app/not-found.tsx`; modified — `src/app/page.tsx`, `src/components/Header.tsx`, `src/lib/utils.ts`.
- **Decisions:**
  - 42 preset phrases, exactly 7 per visible category (greetings, dining, transit, shopping, lodging, emergency), evenly spread per SPEC.md §10's instruction not to repeat the old set's lopsided split. Neutral Latin American Spanish throughout — no `vosotros`, seseo pronunciation written phonetically (`GRAH-see-ahs`, never `grah-THEE-ahs`), `culturalNote` left blank unless a traveller would genuinely get something wrong. Audited programmatically: unique ids, correct per-category counts, no lisped pronunciations, `locale` never hardcoded as a literal.
  - Phrase of the day is picked deterministically by UTC day number from the local presets, rather than calling the `/api/daily-phrase` route SPEC.md §6 describes — no AI, no network, no storage, and the home page stays prerendered (`revalidate: 3600`). That route can replace this later without touching the component.
  - Speech uses `useSyncExternalStore` rather than an effect + `useState`. Voices are external browser state that loads asynchronously; the hook's distinct server snapshot keeps the speak button out of the prerendered HTML entirely rather than rendering it and mismatching on hydration. The first implementation used an effect and was caught by an ESLint `set-state-in-effect` error — rewritten rather than suppressed.
  - The speak button is gated on a voice actually existing (`voices.length > 0`), not on the Web Speech API existing. Some environments — headless Chromium confirmed by direct probe — expose `speechSynthesis` with zero voices, where `speak()` fails silently (`error: synthesis-failed`); a button that flashes and does nothing is worse than no button. Voice preference order is `es-419 → es-US → es-MX → es-CO → es-AR →` any `es-*`, deliberately preferring Latin American voices over European Spanish, which lisps — exactly what the pronunciation guides tell the reader not to do. Verified it picks `es-MX` over `es-ES`.
  - `NavDrawer`'s open state is derived from the pathname it was opened on (`openedOn === pathname`) rather than a boolean toggled by an effect on route change — same lint rule as above, and this approach also closes the drawer correctly on the browser back button for free.
  - A bug **shipped to production** and was only caught by reading the deployed HTML, not the local build: every eyebrow label rendered as `<p class="uppercase text-brand">…</p>` with the `text-eyebrow` class silently missing, losing its 12px size, 0.1em tracking, and 500 weight. Root cause: the type scale (`text-lead`, `text-h2`, `text-eyebrow`, …) lives in Tailwind's font-size namespace, which overlaps the text-*colour* namespace; unconfigured, `tailwind-merge` read `text-eyebrow` as a colour utility and let `text-brand` silently supersede it. The blast radius was every custom type token paired with a colour anywhere `cn()` was used — `text-lead`, `text-h2`, `text-body-bold` all collapsed the same way — not just the one component that broke visibly. Fixed by registering the type scale in `tailwind-merge`'s font-size class group via `extendTailwindMerge` in `src/lib/utils.ts`. Verified in both directions: type and colour utilities now coexist, and genuine conflicts (e.g. `text-lead text-h2`) still collapse correctly.
- **Deviations:** none from SPEC.md's M1 scope.
- **Incomplete:** Category banners are flat CSS gradient washes (`linear-gradient` over the palette's accent tokens), not photography — SPEC.md §5 explicitly calls for "photography that carries the page." This is a placeholder; real images are still needed.
- **Open questions:** none outstanding for M1 itself.

---

### [2026-08-20 23:59] Correct SPEC.md, backfill this build log, update README ahead of M2
- **Milestone:** M2
- **Files:** modified — `SPEC.md`, `README.md`; created — `BUILDLOG.md` (this file).
- **Decisions:**
  - Reversed the earlier decision to gate `/api/translate` behind Firebase Auth in M2. M2 now follows SPEC.md §10's original ordering: a public route, protected only by a 500-character input cap and a coarse per-IP throttle. Full auth arrives in M3, as SPEC.md always specified. This drops `firebase-admin`, the service-account secret, and all Firebase work from M2 entirely — M2 now needs only `ANTHROPIC_API_KEY`.
  - Corrected six places in SPEC.md that described a build not present in the reference repo (`Puriya-translation-project-march-2026`) or its git history, each verified during the M0/M1 build session:
    1. The `sentido-cec08` Firebase project ID doesn't exist. The real reference project is AI-Studio-managed on a non-default Firestore database and unusable as-is.
    2. "Ported from the previous Firebase build" — the old build used Google Gemini for translation, not Anthropic, so there was no AI code to port.
    3. "The old config said 65,536" (max output tokens) — that number appears nowhere in the reference repo; its Gemini service sets no `maxOutputTokens` at all.
    4. The category-taxonomy-bug attribution in §2 rule 3 — the reference repo has no category taxonomy whatsoever (verified by grep across both its commits). The rule itself is sound and was kept; only the false historical claim was removed.
    5. "The previous build had [a floating bottom dock]" — it doesn't; the old build has a conventional top header.
    6. The reference to the old repo's "design section" — it has none, only the stock AI Studio README.
  - Also updated SPEC.md §5 to name the utilities actually implemented (`rounded-card`/`rounded-image` in place of the 24px `rounded-3xl`, and the `@theme inline` colour-token renaming, including the `border-brand` → `border-blush` footgun) and §10 to state explicitly that M2 ships without auth.
  - Updated `README.md`'s Status section (it still read "Milestone 0 — pipeline… nothing else yet," despite M0 and M1 both being merged and live) and its file-layout tree (still M0-only, missing every M1 file).
- **Deviations:** none — this entry is a documentation correction, not a code change.
- **Incomplete:** M2 itself has not been built yet; this entry is prep only. No M2 feature code was written.
- **Open questions:**
  - Category banners are still palette placeholders, carried over unresolved from M1.
  - SPEC.md §8 still recommends `temperature: 0.3`. The current Anthropic API rejects sampling parameters (`temperature`/`top_p`/`top_k`) on `claude-opus-5` — the request would return a 400. This wasn't one of the six items flagged for correction, so SPEC.md hasn't been edited to reflect it; it needs a decision before M2 code lands, and structured outputs + a low `output_config.effort` are the recommended substitute for consistency.

---

### [2026-08-21 02:20] M2: live translation
- **Milestone:** M2
- **Files:** created — `src/lib/translate.ts`, `src/lib/locale.ts`, `src/lib/rateLimit.ts`, `src/app/api/translate/route.ts`, `src/app/translate/page.tsx`, `src/components/TranslateForm.tsx`, `src/components/PhraseCardSkeleton.tsx`, `src/components/ErrorCard.tsx`, `.env.example`; modified — `src/lib/types.ts`, `src/lib/useSpeech.ts`, `src/components/PhraseCard.tsx`, `src/components/NavDrawer.tsx`, `src/app/page.tsx`, `SPEC.md`, `README.md`; added dependencies — `@anthropic-ai/sdk`, `zod`.
- **Decisions:**
  - Confirmed with the user before installing: `@anthropic-ai/sdk` is implied by SPEC.md §3's stack choice; `zod` is not mentioned anywhere in SPEC.md, so it was asked about explicitly rather than assumed. Chosen over raw JSON Schema for `output_config.format` because it gives runtime validation of the model's response for the cost of one small dependency.
  - `category` is deliberately typed as `z.string()` in the structured-output schema, not `z.enum(CATEGORIES)`, even though the schema could enforce it. The runtime `isCategory()` check in `normalizeTranslation()` is the actual defense, matching SPEC.md §2 rule 3 — the same class of bug (a translated label standing in for the slug) needs a runtime fallback to `general`, not a schema that would reject an otherwise-good translation over one bad field. Verified directly: a category of `"Comida y Bebida"` falls back to `general`; a valid slug passes through unchanged.
  - `sourceLanguage`/`targetLanguage` *are* schema-enforced (`z.enum(["en","es"])`) — there's no historical bug class to defend against there, so letting the API reject a malformed value outright is strictly better than a prompt instruction alone.
  - Model is `claude-opus-5` (SPEC.md §3: check the current model string rather than assume one). `output_config.effort: "low"` — a short, well-specified transformation doesn't need deep reasoning — plus structured outputs replace the "temperature around 0.3" consistency SPEC.md §8 originally asked for; sampling parameters are rejected outright on this model (see the Deviations note and SPEC.md's own correction). `max_tokens: 2048`, not SPEC's original ~1024 — thinking tokens count toward the limit and thinking is on by default on this model, so 1024 risked truncation.
  - Corrected SPEC.md §8 to match: the temperature guidance and the "output strictly valid JSON" instruction (a request the model can simply fail) are both replaced with what's actually implemented — structured outputs plus a stated `max_tokens`. Same treatment §5 already got in the prior housekeeping entry, applied here because the conflict was already flagged as an open question rather than left to rot a second time.
  - Translation is bidirectional (an es→en result is English), but `Phrase` and `PhraseCard` were built in M1 assuming Spanish output. Added an optional `targetLanguage?: "en" | "es"` to `Phrase`, absent (defaulting to `"es"`) on all 42 presets, and threaded it through `PhraseCard`'s `lang` attribute and `useSpeech`'s voice selection — `useSpeech.speak()` now takes a language argument and picks from a per-language voice-preference list (English adds `en-US`/`en-GB`) instead of a single memoized Spanish voice. Verified in a real browser against a stubbed speech engine: an es→en result is marked `lang="en"` and picks an English voice, not Spanish.
  - `/api/translate` stayed public per the reversed auth decision (previous entry): the only protections are the 500-character input cap in `translate.ts` and a coarse in-memory per-IP throttle (`rateLimit.ts`, 10 requests/minute, resets on cold start, doesn't survive multiple instances — deliberately weak, stops casual abuse and needs no infrastructure). Verified directly against the running route: exactly 10 requests succeed per IP per minute, the 11th returns 429, a different IP is unaffected, and the first hop of an `X-Forwarded-For` chain is used.
  - `/translate` has no full-bleed banner, unlike the category pages — there's no single category identity to illustrate, so the editorial treatment is typographic only (eyebrow, title, lead), matching SPEC.md §6's literal description of the screen rather than the category-page treatment.
  - Dropped the `server-only` package rather than adding a second unplanned dependency for one file's safety net — Node's own resolution already confines `translate.ts`'s imports to server code (only the route handler imports it), and the client-bundle grep in Verification below checks the actual boundary directly rather than trusting a lint-time guard.
  - `TranslationRequestError`'s constructor was written without a TypeScript parameter property (`this.info = info` instead of `constructor(public readonly info: ...)`) after discovering Node's native `--experimental-strip-types` can't parse that syntax — used to run the pure-function verification below without adding a test runner dependency. A plain field assignment is no less clear and removes an unnecessary compatibility trap.
- **Deviations:** none from SPEC.md's M2 scope as corrected in the prior entry (public route, no auth).
- **Incomplete:**
  - No automated test suite exists yet — verification below was run by hand (`tsx` via `npx`, not installed as a dependency) and will need re-running by hand until M3 or later introduces one.
  - Category banners are still palette placeholders, carried over unresolved from M1.
  - The live Anthropic call itself is unverified end-to-end in this environment — no `ANTHROPIC_API_KEY` is available in the build sandbox. Everything that doesn't require an actual model call was verified directly (see below); the real call needs the key set in Vercel and a pass against the deployed preview.
- **Open questions:**
  - The coarse throttle is exactly as weak as SPEC.md's ordering intends it to be. If usage on the public preview URL turns out to be a real cost problem before M3's auth lands, that's a signal to revisit, not a defect in what was built.

**Verification performed** (see PR for the full breakdown): `npm run typecheck` / `lint` / `build` all clean. Grepped the entire built client bundle (`.next/static/`) for `anthropic`, `Anthropic`, `ANTHROPIC_API_KEY`, `claude-opus`, `@anthropic-ai` — zero matches; the SDK appears only in a server chunk. Pure-function tests against `normalizeTranslation` and `isRateLimited` (11 checks, all passing) covering the bogus-category fallback, empty/whitespace `culturalNote` handling, locale attachment, and per-IP throttle isolation. HTTP-level tests against the running route: empty body, missing field, malformed JSON, and 501-character input all return 400 with no provider name in the body; the throttle triggers exactly on the 11th request per IP and leaves other IPs untouched. Full browser run (Playwright, 390×844) against a mocked `/api/translate` and a stubbed speech engine: empty state, a genuinely-observed loading skeleton under real latency (not just the network being fast), a successful es-target and a successful en-target result rendered with the correct `lang` attribute and voice, the error card with a working retry that re-submits without retyping, and no horizontal overflow.

---

### [2026-08-28 22:30] Add implementer and reviewer subagents
- **Milestone:** M2 (tooling, no feature code)
- **Files:** created — `.claude/agents/implementer.md`, `.claude/agents/reviewer.md`.
- **Decisions:**
  - Two project subagents, both on Sonnet. `implementer` gets Read/Write/Edit/Bash; `reviewer` gets Read/Grep/Glob only, so it structurally cannot "fix" what it reviews.
  - Both prompts carry the CLAUDE.md conventions and the token footguns from the M0/M1 entries above (`border-blush`, `rounded-card`/`rounded-image`, `cn()` for type-plus-colour strings) rather than assuming an agent will read the whole build log.
  - `implementer` is told not to write BUILDLOG.md. The main session owns this append-only file and writes entries from the agent's report — two writers appending independently seemed like the wrong shape for a file whose whole contract is "never rewrite."
  - `reviewer` is told it cannot run lint/typecheck/build (no Bash) and must not claim those checks passed. Left unsaid, a review agent tends to assert green checks it never ran.
- **Deviations:** none. Tooling config, no application code touched.
- **Incomplete:** Neither agent has been exercised on a real task yet. Their prompts are written against the spec, not against observed behaviour.
- **Open questions:** none — superseded by the entry below.

---

### [2026-08-28 22:53] SPEC.md §8: structured outputs and effort, replacing temperature
- **Milestone:** M2
- **Files:** modified — `SPEC.md` (§8), `.claude/agents/reviewer.md`.
- **Decisions:**
  - Resolved the open question carried since the 2026-08-20 entry. SPEC.md §8 now specifies the response shape as a JSON schema passed via `output_config.format`, and `output_config.effort: "low"`. The old "temperature around 0.3" line is gone, replaced with an explicit **do not pass `temperature`/`top_p`/`top_k`** and the reason: current models reject sampling parameters with a 400, which fails the request outright rather than degrading.
  - Verified against the current Anthropic API reference before writing, not from memory. Three things confirmed: sampling params are removed (not merely discouraged) on current models; `format` and `effort` both live *inside* `output_config`; and top-level `output_format` is the deprecated spelling. The reviewer now checks for that deprecated spelling specifically.
  - §8 states plainly that this is **not** a rename of the temperature knob. Structured outputs fixes the response *shape*; `effort` controls *thinking depth and spend*. Neither is a determinism control and the API no longer exposes one, so two identical requests may still return differently-worded translations. Written into the spec because "effort: low is the new temperature: 0.3" is the obvious wrong inference for a future reader to draw.
  - Prompt rule 6 rewritten. It used to say "output strictly valid JSON matching the schema. No markdown fences, no commentary" — instructions that only make sense when the shape is unenforced. Against a constrained decode they are cruft, so rule 6 now just requires every field to be filled, with `culturalNote` as an empty string rather than an absent key. The reviewer flags leftovers of the old wording as cruft rather than as a bug.
  - Kept the requirement that the route handler validate `category` against the `CATEGORIES` tuple in code. A schema `enum` constrains the model, but the handler shouldn't trust a model-supplied slug to index anything without checking.
- **Deviations:** none. This is the decision the previous entry asked for.
- **Incomplete:** No M2 feature code yet. §8 is now internally consistent but has never been executed against the real API — the parameter shape is verified against documentation, not against a 200 response.
- **Open questions:**
  - **`max_tokens` ~1024 is now suspect and was deliberately left alone.** §8 still says ~1024. That number predates adaptive thinking, which is on by default on current models and whose tokens count against `max_tokens`. A translation response is a few hundred tokens, but thinking plus output could exceed 1024 and truncate mid-response. Not changed because it wasn't part of the decision handed down, and the fix depends on the model chosen in §3. Needs a human call before M2 code lands.
  - `session-handoff.txt` line 158 still calls the old "~1024, ~0.3" advice "sensible." It is a dated handoff document, and line 639 of the same file already flags temperature as rejected, so it was left as history rather than edited.
  - Category banners are still palette placeholders, carried over unresolved from M1.

---

### [2026-08-29 12:44] SPEC.md §3/§8: pin claude-sonnet-5 for runtime, max_tokens 4096
- **Milestone:** M2
- **Files:** modified — `SPEC.md` (§3, §8).
- **Decisions:**
  - Closes both open questions from the previous entry, which were always one decision: §3 now pins **`claude-sonnet-5`** for the deployed app's runtime translation calls, and §8 sets **`max_tokens: 4096`**.
  - §3 states the reasoning rather than just the string, because the interesting part is the boundary it draws: Sonnet serves the product's per-request hot path, where translation quality and cultural-note nuance are what `/api/translate` is judged on; Opus stays on the coding agents in this repo, which are a handful of long reasoning tasks with entirely different economics. The spec says explicitly not to "upgrade" the runtime call to Opus because a coding session happens to run on it — that inference is the thing most likely to erode this decision later.
  - §3 also says to raise `effort` and measure before reaching for a bigger model if translation quality turns out to be the binding constraint. Effort is the cheaper dial and the two are independent.
  - 4096 is justified in the spec on the thinking-token point, not on response size. Adaptive thinking is on by default on current models and its tokens count against `max_tokens`, so the cap budgets thinking *plus* answer. The old ~1024 was sized as though the JSON were the only output. At `effort: "low"` thinking is short, but 1024 leaves no margin and truncation would arrive as an incomplete structured output. 4096 is headroom; unused capacity is free, since output bills on tokens generated.
  - 4096 also stays well below the point where the SDKs want streaming to avoid HTTP timeouts, so `/api/translate` remains a plain non-streaming request. Worth recording, because it means the route handler stays simple by choice rather than by accident.
  - Model ID written without a date suffix, deliberately — IDs in this family carry none and appending one yields a nonexistent model.
- **Deviations:** none. This is the decision the previous entry asked for.
- **Incomplete:** Still no M2 feature code. §3 and §8 are now internally consistent and fully specified, but nothing here has been executed against the live API — the model string, parameter shape, and token budget are verified against documentation, never against a 200 response. First real call may still surprise us.
- **Open questions:**
  - `.claude/agents/reviewer.md` was **not** updated. Its translation-call checks point at §8, so `max_tokens: 4096` is covered automatically, but nothing tells it to check the §3 model pin — it would not flag a route handler calling Opus. A two-line addition would close that gap; left out because this task was scoped to SPEC.md.
  - §3's model pin is a decision, not a permanent guarantee. The spec says to reconfirm the string against the Anthropic docs before M2 code lands.
  - `session-handoff.txt` line 158 still calls the old "~1024, ~0.3" advice "sensible" — now wrong on both numbers. Still left as dated history rather than edited; line 639 of the same file already flags the temperature half.
  - Category banners are still palette placeholders, carried over unresolved from M1.

---

### [2026-08-29 21:10] Consolidate M2 onto one branch: land the live translation code against the settled spec
- **Milestone:** M2
- **Files:** modified — `SPEC.md` (§8 rule 7), `src/lib/translate.ts`, `.claude/agents/reviewer.md`; merged in from `claude/translation-app-rebuild-plan-gtstds` — `src/lib/translate.ts`, `src/lib/locale.ts`, `src/lib/rateLimit.ts`, `src/app/api/translate/route.ts`, `src/app/translate/page.tsx`, `src/components/TranslateForm.tsx`, `src/components/PhraseCardSkeleton.tsx`, `src/components/ErrorCard.tsx`, `.env.example`, `src/lib/types.ts`, `src/lib/useSpeech.ts`, `src/components/PhraseCard.tsx`, `src/components/NavDrawer.tsx`, `src/app/page.tsx`, `README.md`, `package.json`, `package-lock.json`, `.gitignore`.
- **Decisions:**
  - **The real finding this session was that M2 was already written and had been sitting unlanded.** `main` is still at M0+M1. PRs #5 and #6 were *closed, not merged*, so the subagents and the §8 structured-outputs rewrite existed only on branches; PR #4 held a complete, verified M2 implementation from an older base; PR #7 held the model/`max_tokens` decision that PR #4 predates. Three open branches, each depending on the previous one, none on `main`. This entry consolidates all of it onto one branch rather than writing M2 a second time.
  - **Model pinned to `claude-sonnet-5`, `max_tokens` 4096** — the user's call, made this session, adopting PR #7 as written. `translate.ts` had shipped `claude-opus-5` / 2048 because it was written before that decision existed. The comment above `MODEL` now carries §3's reasoning rather than just the string, because the failure mode is a future reader "upgrading" the runtime call to match whatever model the coding session runs on.
  - **SPEC.md conflict resolved in favour of the newer §8** (structured outputs, `effort`, 4096) — PR #4's older prose said the same things less precisely and named 2048. The one thing kept from PR #4's side is the canonical-slug instruction, added as **rule 7** with a note explaining why it isn't redundant: `category` is deliberately `z.string()` rather than an enum, so the prompt is the only place the seven slugs reach the model, and `isCategory()` is the backstop rather than the primary instruction. Without rule 7 the spec's prompt and the shipped prompt had drifted apart.
  - **BUILDLOG conflict resolved by keeping both sides in date order** — PR #4's `[2026-08-21 02:20]` entry now sits ahead of the `[2026-08-28]` entries, unedited, including its claims about `claude-opus-5` and 2048 that this entry supersedes. The file's contract is append-only; correcting a past entry in place would have been the wrong fix, so the correction lives here instead.
  - **Closed the `reviewer.md` gap** flagged as an open question in the entry above: it now checks the §3 model pin (Opus in a route handler is a finding, as is a date-suffixed ID) and `max_tokens: 4096`. Previously it would have passed a route handler calling the wrong model.
  - Reverted the `<!-- BEGIN:nextjs-agent-rules -->` block that `next dev` writes into `CLAUDE.md`. It is tool-generated and will reappear on every `next dev`; committing an unrequested edit into the project's own rules file seemed like a call for a human to make, not a side effect of running the dev server.
- **Deviations:** none. The model pin and token cap were decided by the user before any code was written this session, per CLAUDE.md's milestone rule.
- **Incomplete:**
  - **The live model call is still unverified against a 200.** No `ANTHROPIC_API_KEY` and no `ant` profile exist in this environment. The request does reach the API — with a deliberately invalid key it returns a genuine `401 authentication_error` from Anthropic, which proves the transport and the error mapping but says nothing about whether `output_config`, the schema, or the model string are accepted, because auth fails before parameter validation. Every claim about the request shape in this repo is still documentation-verified only. Set the key in Vercel and run one real translation against the preview before calling M2 done.
  - No automated test suite. The pure-function checks below were re-run by hand via `npx tsx`, not installed as a dependency.
  - Category banners are still palette placeholders, carried over unresolved from M1.
- **Open questions:**
  - PRs #4 and #7 are still open and are now fully superseded by this branch. They should be closed rather than merged — merging either would reintroduce the older `max_tokens`/model text.
  - `session-handoff.txt` line 158 still calls the old "~1024, ~0.3" advice "sensible," now wrong on both numbers. Left as dated history.

**Verification performed this session** (not inherited from PR #4 — everything below was re-run after the merge and the model change): `npm run lint`, `npm run typecheck`, and `npm run build` all clean; the build emits `/api/translate` as dynamic and `/translate` as static. Client-bundle containment re-checked directly — grepping `.next/static/` for `anthropic`, `Anthropic`, `ANTHROPIC_API_KEY`, `claude-sonnet`, `claude-opus`, `@anthropic-ai` returns zero matches, and `claude-sonnet-5` appears only in server chunks. Ten pure-function checks against `normalizeTranslation` and `isRateLimited` all pass, including the historical bug shape (`category: "Comida y Bebida"` falls back to `general`), whitespace-only `culturalNote` collapsing to `undefined`, locale attachment, and per-IP throttle isolation. Five HTTP checks against the running route: empty body, malformed JSON, and whitespace-only input all return 400 `empty`; a 501-character input returns 400 `too_long`; and a valid input with an invalid key returns 502 `upstream` with the message "The translation service is unavailable right now." — no provider name in the response body, with the real 401 logged server-side only (SPEC.md §6).

---

### [2026-08-29 21:20] Send anthropic-workspace-id when the API key is identity-linked
- **Milestone:** M2
- **Files:** modified — `src/lib/translate.ts`, `.env.example`.
- **Decisions:**
  - **The first real call to the deployed route failed, and it found a genuine bug.** With `ANTHROPIC_API_KEY` set on the preview, `POST /api/translate` returned 502; the Vercel runtime log shows the underlying cause was a `400 invalid_request_error` from the API: *"anthropic-workspace-id is required when authenticating with an identity-linked API key; send the id of the workspace this request acts in."* Every previous entry in this log said the request shape was "documentation-verified only." This is exactly the class of thing that gap was hiding — nothing about the parameters was wrong, but the client was unusable with the credential actually in use.
  - Fixed by reading `ANTHROPIC_WORKSPACE_ID` and passing it as an `anthropic-workspace-id` default header. **Conditional, not required:** a plain API key needs no such header and the API is happy without it, so the client is constructed with no default headers when the variable is unset. That keeps local development and any non-identity-linked key working exactly as before.
  - Spelled as `defaultHeaders` because the SDK exposes no dedicated option for this — checked `client.d.ts` rather than guessing. The SDK does read an `ANTHROPIC_CUSTOM_HEADERS` env var that could have carried the same header with no code change at all, and that was rejected deliberately: it would have made the deployment depend on an undocumented variable whose purpose no future reader could infer from this repo.
  - `.env.example` now documents both variables, including when the second one is *not* needed. The failure mode worth preventing is someone setting a plain key, seeing the new variable, and inventing a value for it.
- **Deviations:** none. SPEC.md §8 specifies request parameters and says nothing about authentication headers, so no spec change was needed.
- **Incomplete:**
  - **The call still has not returned a 200.** The header is proven to reach the wire, but whether the workspace id the user set is correct — and therefore whether `output_config`, the schema, and the model string are accepted — is unknown until the next real request. This fix removes a blocker; it does not confirm what is behind it.
  - This environment cannot POST to the preview: the egress proxy denies CONNECT to the `vercel.app` host, and the Vercel fetch tool available here is GET-only. So the verification below is against a local stub, not the live API. The remaining check has to be run from a browser or a machine outside this sandbox.
  - Category banners are still palette placeholders, carried over unresolved from M1.
- **Open questions:**
  - If the next attempt returns a 400 naming the workspace id rather than the header, the value in `ANTHROPIC_WORKSPACE_ID` is wrong, not the code — the id comes from the Anthropic console for the workspace the key belongs to.
  - PRs #4 and #7 are still open and still superseded; they should be closed rather than merged.

**Verification performed:** reproduced the shape of the original failure and confirmed the fix against a local HTTP stub standing in for the API via `ANTHROPIC_BASE_URL`, asserting on the headers actually received. With `ANTHROPIC_WORKSPACE_ID` unset the request carries no `anthropic-workspace-id` header (plain-key path unchanged); with it set to `wrkspc_test123` the header arrives on the wire with that exact value. The stub's 500 was mapped to the `upstream` error code and logged server-side without reaching the client, confirming the error path still behaves. `npm run lint`, `npm run typecheck`, `npm run build` all clean; `.next/static/` greps clean for `anthropic-workspace-id` and `ANTHROPIC_WORKSPACE_ID`, so the new variable does not reach the client bundle either.

---

### [2026-08-29 21:30] M2 verified end-to-end against the live API; M2 shipped
- **Milestone:** M2
- **Files:** modified — `README.md`, `BUILDLOG.md`.
- **Decisions:**
  - **The live model call returned a real translation on the deployed Vercel preview, with all four fields populated.** This is the first 200 this project has ever gotten from the API. Every prior entry in this log carried the same caveat — the request shape was verified against documentation, never against a response — and that caveat is now discharged. `claude-sonnet-5`, `output_config.format` with the JSON schema, `output_config.effort: "low"`, and `max_tokens: 4096` are all confirmed accepted as SPEC.md §8 specifies them. Nothing in §8 needed changing.
  - `README.md` now says M2 is shipped rather than built, and states the credential requirement, since that is what stood between "built" and "shipped."
- **Two things blocked it, neither of them in the request parameters:**
  1. **`ANTHROPIC_API_KEY` was misspelled `ANTHROPOC_API_KEY` in the Vercel environment.** The SDK saw no key at all. Worth recording because the symptom is indistinguishable from a missing key, and the variable is set in a web UI where nothing spell-checks it.
  2. **The replacement key was identity-scoped.** Those return `400 invalid_request_error` — *"anthropic-workspace-id is required when authenticating with an identity-linked API key"* — before the API evaluates any request parameter. **A workspace-scoped key fixes this with no code change**, and that is what resolved it.
- **Deviations:** none.
- **Incomplete:** nothing outstanding for M2's translation path itself.
- **Open questions:**
  - **The `ANTHROPIC_WORKSPACE_ID` header support added in the previous entry was not what fixed this, and is now unexercised code.** It was written to make an identity-scoped key work; the actual resolution was swapping to a workspace-scoped key. It is inert by construction — the client is built with no default headers when the variable is unset — so it costs nothing and still makes an identity-linked key viable for anyone who has only that. But it has never run against the real API in the configuration it was written for, and honesty requires saying so rather than letting the previous entry's verification note imply otherwise. A reasonable future call is to delete it as speculative; it was kept because the failure it addresses is one a next deployer can plausibly hit.
  - Category banners are still palette placeholders, carried over unresolved from M1 — now the oldest open item in this log.

---

### [2026-10-06 01:50] SPEC.md: add M5 (show cards) and M6 (trip pack); schema and caching hooks for M3/M4
- **Milestone:** none. This is a spec change ahead of M3, no code.
- **Files:** modified: `SPEC.md` (§6 screens, §7 data model and sync, §9 offline, §10 build order, new §12 and §13), `CLAUDE.md` (build-log milestone list now runs to M6), `BUILDLOG.md`.
- **Decisions:**
  - **Sequencing: M3 → M4 → M5 → M6.** Show cards are only worth having offline, and that needs M4's service worker. The trip pack saves to the vault, so it needs M3. Building either earlier means writing storage twice.
  - **The schema and rules land in M3, not later.** `ShowCard`, `TripPack`, and `SavedPhrase.tripPackId` are in §7 now, so M3 ships the final shape instead of a migration in M5/M6. The ownership rule is specified as a recursive `users/{uid}/{document=**}` match, and the sync helper as collection-generic, for the same reason.
  - **M4 caches app routes by pattern, not a list**, so `/cards` and `/trip` work offline without reopening the service worker.
  - **New sections were appended as §12 and §13 rather than inserted.** That avoids renumbering §8–§11, which code comments and this log cite by number.
  - **Show cards reuse `/api/translate` unchanged.** No new route, prompt, or schema for M5. Address cards make no model call at all, because addresses must not be translated.
  - **Show mode displays `literal`, not `natural`.** §8 defines `literal` as the formal-safe register, which is right for a pharmacist or kitchen. Flagged below because it's a judgement call.
  - **Show mode uses the existing `display` token (32px)** instead of a new, larger type token, to keep §5's scale closed.
  - **Trip pack:** 20 phrases, `max_tokens` 16000, non-streaming, the same model and effort as §8, and a separate 3-per-hour IP bucket. 16000 follows the SDK guidance for non-streaming ceilings. The phrase count and throttle numbers are guesses to be measured, not derived.
  - **The recent-translations cache sits in M6**, not M4, to keep M4's scope as written.
- **Deviations:** none from the existing spec. Every edit adds to §6/§7/§9/§10 without contradicting them.
- **Incomplete:**
  - **Trip-pack latency is unmeasured.** Twenty phrases in one non-streaming call could take tens of seconds. The spec says to switch to streaming if that hurts, but nobody has timed it.
  - **No starter text exists for UI locales other than English.** §12 says it's keyed by UI locale, but only English is drafted.
- **Open questions:**
  - **Gendered Spanish on show cards.** "Soy alérgico" vs "alérgica". The translation prompt doesn't know the user's gender. Options: phrase the starters so the Spanish comes out gender-neutral ("Tengo alergia a…"), or add an optional setting. Not decided.
  - **`literal` vs `natural` in show mode.** See the decision above. Confirm.
  - **Should `/api/trip-pack` require sign-in?** Enforcing it server-side means verifying a Firebase ID token, which most likely means adding `firebase-admin`, a dependency not listed in SPEC.md. As drafted, the route uses M2's public-plus-IP-throttle posture.
  - **Trip pack size: is 20 right?**
  - **Should the recent-translations cache move into M4?** It's small and it's offline behaviour.

---

### [2026-10-06 01:54] SPEC.md: settle the five M5/M6 open questions
- **Milestone:** none. Spec change ahead of M3, no code.
- **Files:** modified: `SPEC.md` (§3, §7, §10, §12, §13), `BUILDLOG.md`.
- **Decisions (the user's, recorded here):**
  1. **Speaker gender: the user picks.** `UserDoc.speakerGender` (`neutral` | `feminine` | `masculine`, default `neutral`; `localStorage` when logged out) ships in M3. M5 adds the setting, an optional `speakerGender` field on `/api/translate`, and a `{{SPEAKER_GENDER}}` prompt variable. `neutral` tells the model to prefer agreement-free phrasing ("Tengo alergia a…").
  2. **Show mode displays `literal`.** Already what §12 said; confirmed.
  3. **`/api/trip-pack` requires sign-in, verified server-side.** `firebase-admin` is now listed in §3 (approved). The throttle is keyed on `uid`, not IP. `/trip` shows a sign-in invitation when logged out. Trip packs are therefore never local-first, so `TripPack.syncedFromLocal` and the `tripPacks` sync path are removed.
  4. **Trip pack size: 25.** The prompt asks for 25 and the route truncates beyond 25. The `max_tokens` 16000 rationale was re-checked at 25 (about 3,750 answer tokens) and still holds.
  5. **The recent-translations cache stays in M6.**
- **Deviations:** none.
- **Incomplete:**
  - **The speaker-gender setting doesn't re-translate existing show cards.** A user who changes it after making cards must edit each card to refresh it. Chosen to keep M5 simple; it could surprise someone.
  - Trip-pack latency at 25 phrases is still unmeasured.
- **Open questions:**
  - **Speaker gender changes the shipped M2 route and prompt (§8) in M5.** It's additive (an optional field defaulting to today's behaviour), but it is the first edit to a shipped prompt. Worth a regression check against the M2 few-shot examples when M5 lands.
  - **"Super picks" in the user's reply was read as "user picks".** Confirm.

### [2026-10-11 12:00] Figma mockup frames for the translator flow
- **Milestone:** M0–M6 (design only; no code touched)
- **Files:** modified BUILDLOG.md. Figma page "Language App" (file z1KG6ozWc2BW0Eg6SqX5QK, node 95:1696): created a `Voyage` color variable collection, a `Header` component, and 8 mobile frames (390×844): 01 Home, 02 Category (Food & Drink), 03 Translate empty, 04 Translate loading, 05 Translate result, 06 Translate error (offline), 07 Vault, 08 Show card (show mode).
- **Decisions:** Variables use SPEC.md §5 token names plus one extra, `error-wash` (#FEF2F2), for the crimson-tinted error card. Display face is EB Garamond Bold (SPEC §11 pairing), body is Inter. Icons are lucide SVGs imported as vectors, with literal hex strokes (not variable-bound). Sample copy is taken from src/lib/phrases.ts where possible; the pharmacy phrase and its cultural note are invented for the mockup.
- **Deviations:** Wordmark text "DIALOG" is a literal in Figma (copied from brand.ts name; Figma has no import). Banner on frame 02 is a gradient, not photography (matches current code, not SPEC §5). Frames 07 and 08 show M3/M5 screens ahead of the current milestone, as design reference only.
- **Incomplete:** No nav drawer, sign-in, /cards list, or /trip frames. No prototype links between frames. Frames are not tokenised for gradients or icon colors. Frame 03 includes a "Recent" list, which is M6 (SPEC §13).
- **Open questions:** Should the flow also cover the nav drawer/speaker-gender setting and sign-in? Is the pharmacy example OK as the canonical result sample?

### [2026-10-11 21:00] Reference phrase lists: es-419, fr-FR, de-DE (100 each)
- **Milestone:** none (reference data, not wired into the app)
- **Files:** created data/phrases/es-419.csv, data/phrases/fr-FR.csv, data/phrases/de-DE.csv; modified BUILDLOG.md
- **Decisions:** Stored under `data/`, outside `src/`, so nothing imports them. Columns: id, situation (category slug), locale, english, natural, literal. All three files share the same 100 ids and English source, so rows join across languages. es-419 = the 42 presets from src/lib/phrases.ts plus 58 new. fr/de swap two Spanish-specific rows: `greetings-little-language` ("I don't speak much French/German") and `general-pay-cash` (replaces "Do you accept dollars?"). Formal register (usted / vous / Sie). Gendered forms avoided where possible; French "Enchanté(e)" and "végétarien(ne)" keep the (e) form.
- **Deviations:** SPEC.md §1 makes other languages out of scope for v1. These files are storage only, at the user's request; no code reads them. The es-419 file has 58 phrases not in phrases.ts.
- **Incomplete:** No pronunciation or culturalNote columns, which the Phrase type requires; they must be added before any import. The 58 new Spanish phrases and all French/German rows are model-written and checked only by a second model pass, not by a native speaker. Locale tags fr-FR / de-DE are assumed.
- **Open questions:** How these get into the app (Firestore vs Neon decision still pending). Whether pronunciation respelling applies to French/German.

### [2026-10-12 00:30] Draft proposal: Firestore → Neon with local-first sync
- **Milestone:** none (planning; precedes M3)
- **Files:** created docs/proposals/neon-migration.md; modified BUILDLOG.md
- **Decisions:** Proposal only. Phrase library bundled from a Neon snapshot; user data via IndexedDB + outbox + `/api/sync`, last write wins on `updatedAt`, tombstones for deletes, client-generated UUIDs.
- **Deviations:** None yet. SPEC.md is unchanged; the proposal lists the exact SPEC edits to apply on approval.
- **Incomplete:** Neon Auth SDK package and env var names are not confirmed. No database has been created.
- **Open questions:** snake_case columns + SQL aliases vs quoted camelCase; Neon Auth vs another provider; `idb` dependency; new Neon project via the Vercel Marketplace.

### [2026-10-12 01:00] SPEC.md: switch data layer from Firestore to Neon
- **Milestone:** none (spec change; precedes M3)
- **Files:** modified SPEC.md, docs/proposals/neon-migration.md, BUILDLOG.md
- **Decisions (owner-approved):** Neon Postgres + Neon Auth (email/password); snake_case columns with SQL aliases (§2 rule 5 rewritten); `idb` approved for IndexedDB; `@neondatabase/serverless` driver; plain SQL migrations, no ORM. The owner creates the Neon project in the Neon console, not via the Vercel Marketplace.
- **Deviations:** None from the approved proposal. Spec changes: §2 rule 5, §3 stack, §7 (Postgres tables, TS shapes, access control via `requireUser()`, phrase library snapshot, IndexedDB + outbox sync), §9 offline bullets, §10 M3/M4/M6, §11, §12 speaker-gender storage, §13 trip-pack auth and storage. `syncedFromLocal` and `UserDoc` removed; `deletedAt` added; timestamps are ISO strings in TS.
- **Incomplete:** No code changes. src/lib/types.ts does not yet match the new §7 shapes; that lands with M3. Neon Auth package and env var names are not confirmed. `.env.example` does not list `DATABASE_URL` yet. The recent-translations cache (§13) still uses localStorage; that is intentional (device-only cache).
- **Open questions:** Once the Neon project exists, `DATABASE_URL` must be set in Vercel project settings. If the project is not linked through the Vercel integration, preview-branch databases won't be created automatically.

### [2026-10-12 01:30] M3: Neon schema, Neon Auth, IndexedDB outbox sync, vault
- **Milestone:** M3
- **Files:** created db/migrations/001_init.sql, db/seed/phrases.sql, scripts/{phraseCsv,build-phrase-seed,export-phrase-snapshot}.mjs, src/lib/phrases.snapshot.json, src/lib/auth/{server,client,requireUser}.ts, src/lib/db/sql.ts, src/lib/local/{db,savedPhrases}.ts, src/lib/sync/{server,engine}.ts, src/app/api/auth/[...path]/route.ts, src/app/api/sync/route.ts, src/app/auth/{actions.ts,sign-in/page.tsx,sign-up/page.tsx}, src/app/vault/page.tsx, src/components/{AccountButton,AuthForm,SaveButton,SyncProvider,VaultList}.tsx. Modified SPEC.md, CLAUDE.md, .env.example, package.json/lock, data/phrases/*.csv (added pronunciation + cultural_note columns), src/lib/{phrases,types,labels}.ts, src/app/layout.tsx, src/components/{Header,NavDrawer,PhraseCard,PhraseCardSkeleton}.tsx.
- **Neon (production branch of project travel-translator, wild-queen-99254638):** migration 001_init applied after a test on a temporary branch (dedupe index verified); 300 phrases seeded (100 per locale). Neon Auth (Managed Better Auth) enabled; trusted origins: travel-translator-phi.vercel.app, this branch's preview URL, localhost:3000. Email verification off (owner decision).
- **Decisions:** Deps added (owner-approved): @neondatabase/serverless 1.2.0, @neondatabase/auth 0.5.0-beta, idb 8.0.4. Sign-up hides `name`; it is the email's local part (owner decision). Auth and DB clients are created lazily so `next build` needs no env vars. IndexedDB database name is the fixed `phrasebook-local`, not derived from brand.name, so a rename can't orphan data. Outbox keyed per row, so repeated edits coalesce. Sign-out clears the device's copy; a different account signing in clears it before syncing. Phrasebook still shows only the 42 es-419 rows with pronunciation (owner decision); phrases.ts now reads the snapshot instead of a hardcoded array (verified identical to the old 42).
- **Deviations:** Postgres column `natural` renamed `natural_text` (reserved word); SPEC §7 updated. Added `synced_at` (server clock) to saved_phrases/show_cards as the pull cursor instead of `updated_at`, because client clocks can't be trusted for ordering; SPEC §7 updated. Added a category check constraint on saved_phrases and a trip_packs(user_id) index, neither in the spec. No `proxy.ts` route protection — nothing in M3 requires sign-in to view.
- **Incomplete:** NOT tested end to end. This environment's network policy blocks *.neon.tech, so no real sign-up, sign-in or sync ran. Verified instead: lint, typecheck, production build; the exact SQL the sync server generates, run on a throwaway Neon branch (LWW newer wins / older ignored, another user's row can't be overwritten, duplicate stored as tombstone, pull query shape). The client sync engine, IndexedDB code, auth pages and SaveButton have only been type-checked. The initial snapshot was exported with --from-csv (Neon unreachable from here); it matches the seed. Saved translation results lose `targetLanguage`, so an es→en result saved to the vault is spoken with a Spanish voice. `user_settings` and `trip_packs` have no reader or writer yet (M5/M6). Server push does 2 HTTP queries per row, fine for tens of rows, slow for hundreds. Neon Auth's shared Google OAuth provider is on by default and unused.
- **Open questions:** Owner must set DATABASE_URL, NEON_AUTH_BASE_URL, NEON_AUTH_COOKIE_SECRET in Vercel (Production + Preview) before auth/sync work on deploys. Preview URLs for other branches are not in Neon Auth's trusted origins. Allow *.neon.tech in this cloud environment's network policy if end-to-end tests should run here.

### [2026-10-12 03:00] M4: service worker, manifest, icons, offline UI
- **Milestone:** M4
- **Files:** created public/sw.js, src/lib/{nav,messages,useIsOffline}.ts, src/components/{ServiceWorkerRegistrar,OfflineBanner}.tsx, src/app/{manifest.ts,apple-icon.tsx}, src/app/pwa-icon/[size]/route.tsx. Modified next.config.ts (sw.js headers), src/app/layout.tsx (appleWebApp, banner, registrar), src/components/{NavDrawer,TranslateForm}.tsx, BUILDLOG.md.
- **Decisions:** Hand-written runtime-cache worker, no dependency (Serwist needs a precache manifest and a new dep; SPEC wants pattern-based caching). Navigations are stale-while-revalidate, keyed by pathname; storing a page first caches the /_next/static JS/CSS/fonts it references, and fonts referenced from CSS. WARM message caches every URL from `warmUrls()` (nav.ts) after registration. /api/*, /auth/*, non-GET, cross-origin, Range and RSC/prefetch requests are not intercepted. Offline with no cached copy falls back to cached "/". Registration is production-only. NavDrawer renders its three top links from `NAV_LINKS`. Icons are ImageResponse routes (`/pwa-icon/{192,512,512-maskable}`, `/apple-icon`) showing the brand initial.
- **Deviations:** SPEC §9 says cache-first for the shell; navigations use stale-while-revalidate (instant from cache, refreshed in background), so cached HTML can be one deploy old. Category images are not cached specially (there are none yet; banners are CSS gradients). Icon glyph is a bold sans initial on crimson, not the serif wordmark, because next/og only bundles a sans font. Hex colours in manifest.ts and the icons duplicate --brand / --bg-main.
- **Incomplete:** No offline fallback page; the fallback is the cached "/". /cards and /trip warm URLs arrive with M5/M6 (add to nav.ts). Cache trimming of static-v1 (400 entries) is untested. No install prompt for iOS. Default favicon.ico unchanged. Not tested: SW update flow across a real deploy, Safari/iOS behaviour, or the signed-in vault offline (only the signed-out vault render was checked).
- **Open questions:** Whether to add a visible iOS "Add to Home Screen" nudge (Safari can evict site storage after ~7 days unless installed).

### [2026-10-12 05:00] M5: show cards, speaker gender
- **Milestone:** M5
- **Files:** created src/app/cards/{page,new/page,edit/page,[id]/page}.tsx, src/app/api/settings/route.ts, src/components/{ChromeGate,EditCard,NewCard,ShowCardForm,ShowCardKindTiles,ShowCardsList,ShowMode,SpeakerGenderControl}.tsx, src/lib/local/{settings,showCards}.ts, src/lib/sync/settings.ts, src/lib/{showCardMeta,showCardTranslate,useWakeLock}.ts. Modified public/sw.js, src/app/layout.tsx, src/app/api/translate/route.ts, src/lib/{translate,labels,messages,nav}.ts, src/components/{NavDrawer,SpeakButton,SyncProvider,TranslateForm}.tsx.
- **Decisions:** Edit lives at a static `/cards/edit?id=` (not `/cards/[id]/edit`) so the worker can warm it once; `/cards/new?kind=` likewise (no kind shows the five tiles). `isShowModePath()` in nav.ts matches `/cards/<x>` except `new`/`edit`; ChromeGate hides Header and OfflineBanner there. `/cards/[id]` pre-renders only `/cards/_shell`; any other id renders the same empty page on demand and ShowMode reads the id from the address bar (useSyncExternalStore) when the route param is `_shell`. The worker serves cached `/cards/_shell` for an uncached `/cards/<id>` navigation that fails; CACHE_VERSION not bumped (only a new fallback, no cache shape change). SpeakButton gained a `tone="dark"` variant because its speaking/hover states are crimson. /api/translate rejects a present-but-invalid `speakerGender` with 400 (absent = neutral). Settings: stored under the "settings" key; sign-in reconcile and PUT-on-change live in SyncProvider + src/lib/sync/settings.ts. The form blocks saving while `___` blanks remain, and blocks a second card with the same kind + text (the server dedupe would silently tombstone it). Title max 80, text max 500 (matches the translate cap). Show mode shows only `literal` + `sourceText` + speak button (no pronunciation).
- **Deviations:** SPEC §12 says the speaker-gender rule uses a `{{SPEAKER_GENDER}}` variable; the prompt is a template literal, so it is `${speakerGender}` interpolation with the same text as rule 7. Show-mode Spanish is `text-display` with `md:text-5xl`, not larger on phones. The show card's `sourceText` is the user's English as typed, not the model's echo.
- **Incomplete:** Translated kinds (allergy/diet/medical/custom), `/api/settings` and the sign-in settings reconcile were NOT run against real services (Anthropic and Neon are unreachable from this sandbox). Translated kinds were exercised with a Playwright-mocked `/api/translate` (request body confirmed `{text, speakerGender}`); `/api/settings` and `reconcileSettings` are only type-checked. Reconcile is per the plan, not last-write-wins: a gender changed offline while signed in is not retried and can be overwritten by the server value at the next sign-in. If the settings read fails at sign-in, later changes aren't PUT until the next sign-in. Rows don't get a rename/edit conflict UI beyond LWW. Wake Lock is untested (headless Chromium). The speak button is hidden in headless (no voices), so it was not clicked. No iOS/Safari check. Category/card list has no search.
- **Open questions:** Should a gender change made offline while signed in be retried (needs a pending flag or updatedAt LWW)? Is `/cards/edit?id=` acceptable vs a nested `[id]/edit` route? Should show mode also show pronunciation?

### [2026-10-12 08:00] M6: trip pack, trip filter, recent translations cache
- **Milestone:** M6
- **Files:** created src/lib/tripPack.ts, src/app/api/trip-pack/route.ts, src/app/api/trip-packs/route.ts, src/app/trip/page.tsx, src/components/TripPackBuilder.tsx, src/lib/local/{tripPacks,recentTranslations}.ts. Modified src/lib/{translate,rateLimit,messages,nav}.ts, src/lib/auth/requireUser.ts, src/lib/local/savedPhrases.ts, src/lib/sync/engine.ts, src/components/{TranslateForm,VaultList}.tsx, BUILDLOG.md.
- **Decisions:** Shared prompt rules are `sharedPromptRules` in translate.ts (literal/natural, neutral Spanish, pronunciation, cultural note, category, speaker gender); both prompts compose them; translate prompt checked byte-identical to the old one for all three genders. translate.ts now exports `client`, `MODEL`, `EFFORT`, `TranslationSchema` for tripPack.ts. Trip-pack prompt numbering follows the code (category is rule 6, gender 7), not SPEC §8's numbering where category is 7. rateLimit.ts has named buckets (`translate` 10/min per IP, `tripPack` 3/hour per user id); the trip-pack throttle runs after validation so a rejected request doesn't spend one. `requireUser()` takes an optional 401 message. Trip packs are created online only: `/api/trip-packs` POST (idempotent on id, 409 if the id belongs to someone else) then IndexedDB `tripPacks`, then phrases via `savePhrase(phrase, { tripPackId })`. phraseCount is the number of NEW phrases in the pack; if every checked phrase is already saved, no pack is created. `refreshTripPacks()` runs at the end of every successful sync pull and only notifies on change (avoids a sync loop). Post-processing also drops blank and repeated-sourceText phrases before the min-10 check, and sets targetLanguage "es" (Phrase has no sourceLanguage field). A 401 from /api/trip-pack flips the page to the sign-in invitation. Recent list shows the 10 newest of the 50 cached. New `OFFLINE_TRIP_MESSAGE` in messages.ts (existing OFFLINE_MESSAGE says "Translation"). /trip is in warmUrls() via NAV_LINKS (no duplicate entry added).
- **Deviations:** Recent-translations key includes speakerGender (SPEC §13 says text + locale only) because the translation differs by gender (§12). A tapped Recent item also shows the "Saved on this device" label when online (SPEC only specifies offline).
- **Incomplete:** Not run against real Anthropic, Neon or Neon Auth (unreachable). The `/api/trip-pack` model call, `/api/trip-packs` SQL and the real session flow are only type-checked; the signed-in /trip UI was exercised with mocked auth and API responses. No prompt-quality or latency measurement; Vercel Fluid Compute (300s) not confirmed for the project. Trip packs can't be renamed or deleted; an empty server pack remains if local writes fail after the POST. Per-card bookmark buttons remain active inside the preview. localStorage recents are not cleared on sign-out. No test runner: post-processing and rate limiter were checked with a throwaway script.
- **Open questions:** Clear recents on sign-out? Make trip packs deletable (needs DELETE route and tombstone)? Is forcing targetLanguage "es" right for future non-Spanish locales?

### [2026-10-12 11:18] Live QA of M3-M6 on Vercel preview via temporary self-test route
- **Milestone:** M3 / M4 / M5 / M6
- **Files:** created then deleted src/app/api/qa-selftest/route.ts (commit 5dc54eb added it; this commit removes it); modified BUILDLOG.md
- **Decisions:** The sandbox cannot reach *.vercel.app or *.neon.tech and the Vercel fetch tool is GET-only, so the checks ran server-side on the preview from a route gated by QA_TOKEN (preview-only env var). Results: all steps passed (allOk true). /api/sync without cookie returned 401. Sign-up for users A and B worked, and get-session returned A's id. Push and pull of a saved phrase worked. B pushing the same row id with natural "HIJACK" and a later updatedAt returned 200 but did not change A's row, and B could not see A's row. Settings PUT/GET returned feminine. /api/translate returned "¿Dónde está el baño?" with category general. /api/trip-pack returned 25 phrases in 37.3s. /api/trip-packs create and list worked. Two test users were kept on purpose: qa+a-1791803867368a@example.com and qa+b-1791803868170b@example.com (rows in neon_auth."user").
- **Deviations:** None against SPEC.md. The temporary route itself was not part of the spec and has been removed.
- **Incomplete:** Browser-level UI on a real phone is still untested: offline behaviour, service worker, show mode, wake lock, speech, install/PWA. Only the HTTP API was exercised. Test users and their saved phrase and trip pack remain in the database.
- **Open questions:** Whether to delete the two QA users and their data. Whether the in-memory rate limits behave acceptably on serverless, where each instance has its own memory.

### [2026-10-28 18:06] Pinned essentials on the home screen
- **Milestone:** post-M6 (not a SPEC.md milestone — requested directly in chat)
- **Files:** created src/lib/essentials.ts, src/components/EssentialPhrases.tsx. Modified src/app/page.tsx, src/lib/dailyPhrase.ts, src/lib/phrases.ts (comment only), data/phrases/es-419.csv, src/lib/phrases.snapshot.json, db/seed/phrases.sql, BUILDLOG.md.
- **Decisions:** Eight `general` repair phrases are pinned above the phrase of the day under "Essentials / When you're stuck": don't understand, slower, repeat, can you help, bathroom, lost, map, sorry. Pinned by id in `ESSENTIAL_PHRASE_IDS` (locale-independent; text resolves through PRESET_PHRASES and `brand.defaultLocale`); a missing id throws at build. The `general` rows had no pronunciation, so PRESET_PHRASES dropped them entirely — I wrote es-419 pronunciations for the eight (seseo, stressed syllable in caps, matching the existing rows). Snapshot regenerated with `--from-csv` and seed rebuilt; the diff is exactly those eight pronunciation fields in each file. Compact list rather than eight PhraseCards so all eight fit on one phone screen; speak button only, no save button, literal or cultural note. dailyPhrase now excludes the essentials so they never appear twice on the home page; this also keeps the daily rotation pool at the original 42, so today's phrase is unchanged.
- **Deviations:** SPEC.md §4 says `general` has no home tile. There is still no tile or route; the eight phrases appear in a pinned list instead.
- **Incomplete:** Neon's `phrases` table does NOT have the new pronunciations until db/seed/phrases.sql is applied; a later `export-phrase-snapshot.mjs` run from Neon would blank them again. `npm run build` could not run here (Google Fonts unreachable from the sandbox); lint and typecheck pass, and the home page was checked through `next dev` HTML only, not visually. The other 8 `general` rows, and all de-DE/fr-FR equivalents, still lack pronunciations. The trip-pack prompt lists PRESET_PHRASES as existing phrases, so it now also includes the eight essentials. Pronunciations were not reviewed by a native speaker.
- **Open questions:** Should "Do you speak English?" (greetings) join the pinned list? Should essentials get a save button? Apply the seed to Neon now?

### [2026-10-29 10:05] Stamp blues re-skin: tokens app-wide, Home + translate result rebuilt
- **Milestone:** post-M6 (not a SPEC.md milestone — requested directly in chat)
- **Files:** created src/components/TranslationResult.tsx. Modified src/app/globals.css, src/app/layout.tsx, src/app/manifest.ts, src/app/apple-icon.tsx, src/app/pwa-icon/[size]/route.tsx, src/app/page.tsx, src/app/translate/page.tsx, src/components/{AccountButton,CategoryGrid,DailyPhraseCard,EssentialPhrases,Eyebrow,Header,NavDrawer,SaveButton,ShowMode,SpeakButton,TranslateForm}.tsx, src/lib/{categoryMeta,labels,utils}.ts, SPEC.md §5 (+2 lines elsewhere), CLAUDE.md, BUILDLOG.md.
- **Source:** Figma file z1KG6ozWc2BW0Eg6SqX5QK (Playground Env) › Language App › "Stamp blues palette · A Light editorial" — Home (113:863) and Translate result (113:950). Only those two frames exist in this palette; the user chose "tokens app-wide + rebuild those two screens, recolor the rest".
- **Decisions:** Kept every SPEC token *name* and remapped values to the five Figma variables (surface-1 navy #1A1856, surface-2 indigo #33308A, surface-3 mint #A6DCD9, surface-4 stone #F2F1EA, accent-2 #16151C), so all other screens recolor with no per-file edits. New tokens: --accent-rule (bg-rule), text-wordmark, rounded-tile (18px), rounded-field (20px); --accent-gold removed (only the banner washes used it; washes redone from the new palette). Fonts: Fraunces (light italic, SOFT 0 / WONK 1 via `.font-display` in @layer utilities) + Manrope, both via next/font/google — no new npm dependency. Icons stay lucide (repo rule); Figma's could not be downloaded (figma.com blocked from the sandbox) so they were matched by eye: MessageCircle, Utensils, BusFront, ShoppingBag, BedDouble, Siren. Show mode's Spanish switched from font-display to bold sans so it does not become light italic. Home date is MM.DD.YYYY in UTC, the same day dailyPhrase() picks by. Locale shown in the home eyebrow via a new localeLabel() (labels.ts), not hardcoded.
- **Deviations:** (1) Essentials ("When you're stuck") is not in the Figma frame; placed above the daily phrase, styled as an outlined list. (2) Daily phrase card has no save button (Figma has none). (3) Category tiles no longer show phrase counts (Figma has none). (4) The translate result frame shows no submit button; a "Translate" indigo pill is kept under the input because the form needs one. (5) Translate page lead paragraph removed (not in the frame). (6) --text-muted is indigo, not a grey — the design has no grey; muted text is less distinct from ink than before. (7) --border-light is solid navy, so every hairline in un-redesigned screens is now a full-strength outline. (8) No shadows anywhere (--shadow-soft: none).
- **Incomplete:** Category, vault, cards, show mode, trip, auth and the translate loading/error states are recolored only — no Figma frames exist for them in Stamp blues. Lodging icon in Figma looks like it may be lucide `Sofa`, not `BedDouble` — unverified. Fonts were NOT seen locally (Google Fonts unreachable; screenshots used fallbacks); confirm on the Vercel preview. Speak buttons were not visible in screenshots (headless Chromium has no voices). App icons keep their existing letterform; only colours changed. No dark-mode work (Figma's "B Dark poster" variant not built).
- **Open questions:** Sofa vs BedDouble for lodging? Should the daily card regain a save button? Build the B Dark poster variant as a dark theme later?

### [2026-10-30 13:00] Security hardening: Next.js 16.4.3, open-redirect fix, security headers, sync throttle, clear recents on sign-out
- **Milestone:** none (security fixes from the 2026-10-30 review, separate from M7; branch `fix/security-hardening` off `main`)
- **Files:** modified `package.json`, `package-lock.json` (next and eslint-config-next 16.3.1 → 16.4.3), `next.config.ts`, `src/app/auth/actions.ts`, `src/app/api/sync/route.ts`, `src/lib/rateLimit.ts`, `src/lib/local/db.ts`, `src/lib/local/recentTranslations.ts`, `BUILDLOG.md`.
- **Decisions (owner-approved "go", 2026-10-30):**
  - Next.js 16.4.3 clears its three critical RCE advisories (incl. `next/og` ImageResponse, which the icon routes use). `npm audit`: 17 → 15 (critical 2 → 1).
  - `safeNext()` blocked `//evil.com` but let `/\evil.com` through, which browsers treat the same way: an open redirect after sign-in. It now rejects backslashes and whitespace, and resolves the path against a placeholder origin. 10 payloads checked (`/\evil.com`, `//evil.com`, `/\t/evil.com`, `https://…`, `javascript:` → `/vault`; real paths kept with query and hash).
  - Security headers on every response: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (camera, mic, geolocation off; the menu scanner's file input needs none), and a **report-only** CSP.
  - `/api/sync` gets a `sync` bucket: 30 requests per minute per verified user id, on GET and POST. A 429 is an ordinary sync error to the device: outbox kept, retried on the next focus or online event.
  - `clearUserData()` (sign-out and account switch) now also clears the recent-translations localStorage cache.
- **Checks:** lint, typecheck, `next build` clean on 16.4.3. `next start`: every page (/, /translate, /vault, /trip, /cards, /phrasebook/dining, /auth/sign-in, /pwa-icon/192, /sw.js) returns 200; all five headers present; `/sw.js` keeps its no-cache header.
- **Deviations:** none from SPEC.md.
- **Incomplete:**
  - **CSP is report-only and cannot be enforced yet:** headless Chromium reports an `unsafe-eval` violation on every page under `next start`. Its source isn't identified yet; enforcing as written would break the app.
  - **Not fixed: better-auth / `@neondatabase/auth` (1 critical, highs).** The fix is 0.5.0-beta → 0.7.0-beta, flagged breaking; needs sign-in, sign-up and sync tested against real Neon. Separate PR.
  - The sync throttle is the same coarse in-memory limiter as the others (per instance, resets on cold start).
  - Not run against real Neon or Anthropic from here; sign-out clearing was type-checked, not clicked through.
  - Owner dashboard items, not code: Anthropic spend cap, Vercel Firewall rate limit on `/api/translate`, Neon Auth email verification.
- **Open questions:** Enforce the CSP once the `unsafe-eval` source is found?

### [2026-11-09 03:04] Onboarding (version A: one question per screen)
- **Milestone:** none (not a SPEC.md milestone; requested directly in chat after the owner picked version A of two mockups)
- **Files:** created `src/app/welcome/page.tsx`, `src/components/OnboardingFlow.tsx`, `src/components/OnboardingGate.tsx`, `src/components/TripRow.tsx`, `src/lib/destinations.ts`, `src/lib/onboarding.ts`. Modified `src/app/page.tsx`, `src/components/ChromeGate.tsx`, `src/components/NavDrawer.tsx`, `src/lib/labels.ts`, `src/lib/local/settings.ts`, `src/lib/nav.ts`, `src/lib/types.ts`, `CLAUDE.md`, `BUILDLOG.md`.
- **Decisions:**
  - Flow: welcome → trip (destination + month) → speaker gender → Spanish level → optional account → Home. Every question has Skip; skipping keeps the current value. Each answer is written to IndexedDB on Next, so quitting halfway keeps what was answered. The account step is skipped when already signed in.
  - Route `/welcome`, one client component with step state (not one route per step). Header hidden there via `isChromelessPath()`. Added to `warmUrls()` so it's cached offline.
  - Trigger: `OnboardingGate` on Home only. It skips (and marks done) anyone signed in, and any device that already has saved phrases or a settings row, so existing users are not sent through it. The done flag is in localStorage (`onboarding-done-v1`), not IndexedDB, because `clearUserData()` wipes IndexedDB on sign-out.
  - New permanent slugs: `SPANISH_COMFORT_LEVELS` = `none` / `basic` / `conversational`. Destination stored as an ISO 3166-1 alpha-2 code, month as `YYYY-MM`. All three are optional fields on `UserSettings`.
  - Countries: `src/lib/destinations.ts`, keyed by locale (18 es-419 countries; Spain excluded as not es-419; territories with a planned dialect pack excluded). Data, not logic; nothing branches on a country.
  - Gender step shows one es-419 example per option (`SPEAKER_GENDER_EXAMPLES` in labels.ts, keyed by target locale): "No como carne." / "Soy vegetariana." / "Soy vegetariano." Uses the existing "Neutral" label, not the mockup's "No preference", to match the nav drawer.
  - Home: `TripRow` ("Mexico · March 2027 → Build a trip pack") under the translate entry, linking to `/trip`; renders nothing without a destination. The mockup put it at the very top; I kept the translate entry first.
  - Nav drawer: a "Change trip and Spanish level" link reopens `/welcome` with current answers preloaded.
- **Deviations:**
  - SPEC.md has no onboarding, no `/welcome` route, and no destination/month/comfort fields. SPEC.md was NOT updated; it should be if this stays.
  - Month chips show the next 6 months + "Later"; "Later" stores nothing (same as no answer).
- **Incomplete:**
  - **Destination, travel month and Spanish level are device-only.** No migration and no `/api/settings` change: they do not sync, and they are wiped on sign-out like other local data. Speaker gender does sync (existing path).
  - **Spanish level changes nothing yet.** It is stored and never read.
  - **The trip row doesn't pre-fill the trip-pack builder**; the user retypes the destination there.
  - The optional comfort quiz is not built, and no placeholder link is shown.
  - First visit renders Home briefly before the client redirect to `/welcome` (the gate waits for the session and an IndexedDB read). No server-side redirect.
  - Radio groups use buttons with `role="radio"` like `SpeakerGenderControl`; arrow-key navigation inside a group is not implemented.
  - Verified with Playwright against `next dev` (iPhone 13 emulation): first visit redirects to `/welcome`; the full flow stores `{destination:"MX", travelMonth:"2027-03", speakerGender:"feminine", spanishComfort:"none"}`; Home shows "Mexico · March 2027"; reload stays on Home; a device with an existing settings row is not redirected; no console errors. Not tested: the "Create account" path, the signed-in skip, offline, a real phone. `npm run build` not run. lint + typecheck pass.
  - `next dev` auto-generated an untracked `AGENTS.md` at the repo root; not committed, left in the working tree.
- **Open questions:** What should Spanish level change? Add `destination`, `travel_month`, `spanish_comfort` columns to `user_settings` and sync them? Pre-fill the trip-pack title from the trip? Update SPEC.md with an onboarding section?

### [2026-11-09 03:15] Commit Next.js-generated AGENTS.md
- **Milestone:** none (housekeeping)
- **Files:** created `AGENTS.md` (generated, not hand-written). Modified `BUILDLOG.md`.
- **Decisions:** `next dev` (16.4.3, `node_modules/next/dist/server/lib/generate-agent-files.js`) writes a managed block into `AGENTS.md` and re-creates it if deleted, leaving the tree dirty after every dev run. Verified the source before committing; the block only tells agents to read `node_modules/next/dist/docs/` before writing code. Committed as-is, per Next's own guidance.
- **Deviations:** none.
- **Incomplete:** none.
- **Open questions:** Keep it, or opt out with `agentRules: false` in next.config and delete the file? It is agent-facing text that future sessions will read alongside CLAUDE.md.

### [2026-11-09 13:47] Sync onboarding answers to user_settings
- **Milestone:** none (follow-up to onboarding, #17; owner said "yes" to adding the columns)
- **Files:** created `db/migrations/002_onboarding_settings.sql`. Modified `src/app/api/settings/route.ts`, `src/lib/sync/settings.ts`, `src/components/SyncProvider.tsx`, `src/lib/types.ts` (comment), `SPEC.md` §7 (table + sync rule), `CLAUDE.md`, `BUILDLOG.md`.
- **Decisions:**
  - Three nullable columns on `user_settings`: `destination` (check `^[A-Z]{2}$`), `travel_month` (check `YYYY-MM`), `spanish_comfort` (check against the three slugs). Null = not answered. `add column if not exists` + `on conflict do nothing` on the migrations row, so re-running is harmless.
  - `PUT /api/settings` is now a partial update: any subset of `speakerGender`, `destination`, `travelMonth`, `spanishComfort`; null clears an answer; unknown keys and empty bodies are 400. Column names come from a fixed map; values are parameters.
  - Sign-in merge, per field: speaker gender keeps the M5 rule (server `neutral`/missing → device wins). Each onboarding answer: server null → device value uploads; server set → server wins and is written locally. Sign-out → sign-in now restores the trip row, and a new device gets the answers.
  - While signed in, `SyncProvider` PUTs only changed fields. The last-known server state only advances when a PUT lands, so a failed field is retried with the next local change (previously gender was marked known before the PUT, and a failure was only fixed at next sign-in). If the sign-in upload fails, `reconcileSettings()` returns the server's view for the same reason.
  - The branch was restarted from main after #17 merged; the old remote branch (same tree as main) was merged in rather than force-pushed over.
- **Deviations:** none from SPEC.md; §7 was updated in the same change to describe the columns and merge rule.
- **Incomplete:**
  - **Migration 002 is NOT applied to Neon.** Until it is, GET/PUT `/api/settings` fail on production (they select the new columns). Sync is best effort so the app keeps working, but speaker gender stops syncing too. Apply before or with the merge.
  - Verified: migrations 001+002 (and 002 twice) on PGlite 0.2.17 (embedded Postgres, scratchpad only, not a repo dependency); the route's SQL construction for insert, partial update, null clear, and the three check-constraint rejections. Merge rules: 5 cases run against the real `src/lib/sync/settings.ts`, transpiled with stubbed fetch/IndexedDB, all pass. Signed-out onboarding Playwright run still passes. lint + typecheck pass.
  - Not verified: the route against real Neon or a real signed-in session (no auth env in this sandbox; `/api/settings` returns 500 locally because `NEON_AUTH_*` are unset, which predates this change).
  - Merge is "server wins when set", not last-write-wins by timestamp: an answer changed on a signed-out device is overwritten by the server's older answer at next sign-in.
- **Open questions:** Apply 002 to Neon production now? Is "server wins when set" acceptable, or should answers use last-write-wins on `updatedAt` like saved phrases?

### [2026-11-09 14:50] Applied migration 002 to Neon production
- **Milestone:** none (follow-up to the onboarding sync change; owner said "apply it")
- **Files:** modified `BUILDLOG.md` only.
- **Decisions:** Applied `002_onboarding_settings` to the production branch of Neon project `wild-queen-99254638` as one transaction (the `alter table` + the `schema_migrations` row), via the Neon MCP. Not tested on a temporary branch first; it was tested on PGlite, and it only adds nullable columns.
- **Deviations:** none.
- **Incomplete:** Verified after applying: `schema_migrations` = `001_init, 002_onboarding_settings`; `user_settings` has `destination`, `travel_month`, `spanish_comfort` (text) and the three new check constraints; the one existing row kept its `speaker_gender` and has nulls in the new columns. The API was not exercised against it with a real signed-in session. The earlier entry's "Migration 002 is NOT applied" item is now resolved.
- **Open questions:** none new.

### [2026-11-09 15:30] Onboarding design feedback (owner review of screens 1–4)
- **Milestone:** none (follow-up to onboarding, #17)
- **Files:** modified `src/components/OnboardingFlow.tsx`, `src/lib/onboarding.ts`, `BUILDLOG.md`.
- **Decisions:**
  - Screen 1: heading upright and larger (44px / 1.05, Fraunces light). It needs `not-italic!` because `.font-display` (globals.css `@layer utilities`) sets italic and wins over a plain `not-italic`. Checked in the browser: computed `font-style: normal`, 44px.
  - Screen 2: country and month are native `<select>`s styled like the app's fields (rounded-field, ink outline, lucide MapPin/Calendar + ChevronDown). Native so phones open their own picker. Both default to "Not sure yet" (= no answer). Months: all twelve, full names, calendar order; each maps to its *next occurrence* (`monthOptions()` replaces `upcomingMonths()`), so picking March in November stores next year's March. The "Later" option is gone. The country search field is gone (a select replaces it).
  - Screens 3 and 4: gap between options 8px → 16px; option label `text-h2` (20px/600, was 16px); example/hint `text-body` italic in curly quotes (was 14px; gender examples were bold). Radio nudged down to align with the larger label.
- **Deviations:** none from SPEC.md (onboarding isn't in SPEC.md).
- **Incomplete:**
  - A saved month that is no longer a next occurrence (e.g. a trip month now in the past) shows as "Not sure yet" in the dropdown; the stored value stays until changed.
  - Native selects ignore most styling of the opened list; only the closed control matches the design.
  - Verified with Playwright against `next dev` (iPhone 13): screenshots of all four screens, 13 month options (placeholder + 12), 19 country options (placeholder + 18), full flow still stores the answers and shows "Mexico · March 2027" on Home. lint + typecheck pass. The only console error is `/api/auth/get-session` 500 from unset `NEON_AUTH_*` locally (pre-existing).
- **Open questions:** Should screens 2–4 headings also go upright to match screen 1?

### [2026-11-12 21:26] State the mission in SPEC.md §1 and CLAUDE.md
- **Milestone:** none (docs)
- **Files:** modified `SPEC.md`, `CLAUDE.md`, `BUILDLOG.md`.
- **Decisions:**
  - SPEC.md §1 now opens with the owner's mission (a situational travel companion) and a "What it is not" list: not a language-learning app, not a stock phrasebook, not a general-purpose translator. The old opening line ("a travel phrasebook and contextual translator") is gone; "English speakers in Spanish-speaking countries" moved into the v1 scope line, so it reads as scope, not identity.
  - CLAUDE.md gains a "Mission" section above "Source of truth" with the same statement and a test question for any feature.
  - The test question's wording and the "no lessons, streaks, drills, progress" examples are mine, approved by the owner in outline, not dictated word for word.
- **Deviations:** none.
- **Incomplete:**
  - Docs only. No code or UI copy was changed to match; `brand.tagline`, README and the rest of SPEC.md (which still says "phrasebook" throughout, e.g. §8's prompt "travel phrasebook app") were not reviewed against the new wording.
- **Open questions:**
  - The Daily Phrase card on Home is a learning-app pattern rather than a situational one. Keep, change or remove?

### [2026-11-12 21:45] Draft proposal: companion pass (six improvements to existing features)
- **Milestone:** none yet (proposed as M8, built before M7 menu scan; owner to confirm)
- **Files:** created `docs/proposals/companion-pass.md`; modified `BUILDLOG.md`.
- **Decisions:**
  - Plan only, no feature code and no SPEC.md change. The six features are the owner's pick: use onboarding answers, replace the Daily Phrase card, likely replies, situations within categories, fill-in-the-blank phrases, show any phrase full-screen.
  - The sub-grouping inside a category is called a "moment" in code, because the CSV column that holds the category is already named `situation` and Home labels the category grid "Situations".
  - Fill-in-the-blank never assembles Spanish at runtime: every option is authored as a whole fragment per template, so article and contraction agreement can't break.
  - Show-any-phrase is a client overlay, not a route, so it needs no id lookup and no service-worker change.
  - Phase order puts the pure-client feature first and the three data-shape changes last.
- **Deviations:** none.
- **Incomplete:**
  - Seven owner decisions are open (proposal §2). Three block the start.
  - Time estimates are guesses from how long M3–M6 took.
  - The proposed moment slugs are a first cut; they were not checked against the 100 phrases one by one.
  - Bundle-size and trip-pack latency effects are estimated, not measured.
- **Open questions:**
  - Who reviews the roughly 300 lines of Spanish this plan has me author?
  - Correction to an earlier chat answer: 50 es-419 phrases are hidden for lack of a pronunciation guide, not 58.

### [2026-11-13 04:02] M8 phase 0: companion pass written into SPEC.md
- **Milestone:** M8
- **Files:** modified `SPEC.md` (§6, §7, §8, §10, §12, new §14), `docs/proposals/companion-pass.md` (status + owner decisions), `BUILDLOG.md`.
- **Decisions:**
  - Owner approved the plan on 2026-11-13: pronunciation for all presets, the "Your trip" card, M8 built before M7, `natural` in the full-screen overlay. Phases run back to back and are merged as they pass; the owner is consulted only on security, monetary cost and vital dependencies.
  - Owner chose ship-first for authored Spanish. So every authored row carries `review` (`draft`/`ok`), each authoring phase writes a review document under `docs/review/`, and high-stakes phrases with draft text show an alert icon that opens "This text is still a draft".
  - Two plan decisions the owner did not answer follow my recommendation, under the "only critical decisions" instruction: likely replies are collapsed in lists, and trip-pack phrases get at most two replies.
  - "High-stakes" is defined as the `emergency` category, the `dietary` moment, and allergy or medical templates. That definition is mine.
- **Deviations:** none.
- **Incomplete:** SPEC.md §7 lists the new tables and columns, but no migration exists yet; they land in phases 4–6.
- **Open questions:** none blocking.

### [2026-11-13 04:02] M8 phase 1: show any phrase full-screen
- **Milestone:** M8
- **Files:** created `src/components/ShowSurface.tsx`, `ShowPhraseOverlay.tsx`, `ShowTrigger.tsx`; modified `ShowMode.tsx`, `PhraseCard.tsx`, `EssentialPhrases.tsx`, `TranslationResult.tsx`, `SPEC.md`, `BUILDLOG.md`.
- **Decisions:**
  - On phrase cards and the essentials list the phrase itself is the control (tap the Spanish; a small expand glyph marks it). The plan said a third round button; that would have added about 50px to every card. The translate result keeps an icon button in its action row. SPEC.md §14 says this.
  - Type scale in the overlay: 56px up to 18 characters, 44px up to 40, otherwise the 36px floor. Show cards are unchanged.
  - Back closes the overlay through one pushed history entry, guarded so React strict mode does not push two.
- **Deviations:**
  - SPEC.md §12 puts the user's English under the shown text in `--text-muted`. Since the Stamp blues re-skin that token is indigo, which is unreadable on the navy surface. It is now `text-inverse` at 70% opacity, for show cards as well as the new overlay.
- **Incomplete:**
  - The speak button inside the overlay was not exercised: headless Chromium has no voices, so the button does not render there. It is the same `SpeakButton` show cards already use.
  - Show mode for a real saved card was not re-tested end to end; only the "card isn't on this device" path was loaded after the refactor.
  - Not tested on a physical iOS or Android device, including the Android back button.
  - The overlay is reachable from every `PhraseCard`, so the vault and trip-pack preview get it too; neither was screenshotted.
- **Open questions:** none.
- Verified with Playwright (iPhone 13 emulation, `next dev`): 8 triggers on Home, 7 on the dining page; overlay opens, focus lands on Close; Escape, the close button and Back each close it and leave the URL unchanged; focus returns to the phrase. lint, typecheck and build pass.

### [2026-11-13 04:11] M8 phase 2: onboarding answers reach translate and trip pack
- **Milestone:** M8
- **Files:** created `src/lib/traveller.ts`, `scripts/eval-translate.mjs`; modified `src/lib/translate.ts`, `src/lib/tripPack.ts`, `src/app/api/translate/route.ts`, `src/app/api/trip-pack/route.ts`, `src/lib/local/settings.ts`, `src/lib/local/recentTranslations.ts`, `src/lib/showCardTranslate.ts`, `src/components/TranslateForm.tsx`, `TripPackBuilder.tsx`, `ShowCardForm.tsx`, `BUILDLOG.md`.
- **Decisions:**
  - One `Traveller` object (speaker gender, destination, travel month, Spanish level) replaces the bare `speakerGender` argument everywhere a model call is made, show cards included.
  - Only a country name looked up from `destinations.ts` reaches the prompt. The request's text never does, so the new fields are not a prompt-injection path.
  - `basic` adds no rule: a traveller with no destination and `basic` (or no answer) gets a prompt byte-identical to the one before this phase.
  - The recent-translations key keeps its old form when neither destination nor comfort is set, so entries cached before M8 still match.
  - The trip-pack title is suggested from onboarding until the user types; it is derived, not copied into state.
- **Deviations:** none.
- **Incomplete:**
  - **The new prompt rules have not been run against the live model.** This container has no `ANTHROPIC_API_KEY`, and the Vercel preview's key is rejected by the API ("invalid x-api-key", 401, seen in the preview's runtime log at 04:09 UTC). A temporary preview-only self-test route was added to find that out and removed again in the same PR. Prompt assembly was checked offline: the rules are numbered correctly and appear only when set.
  - `scripts/eval-translate.mjs` is written but has never been run, for the same reason.
  - `/trip` could not be opened in the browser locally (it needs a session and there are no `NEON_AUTH_*` variables here), so the title prefill and the trip-pack request body were type-checked but not seen working.
- **Open questions:**
  - Is the production `ANTHROPIC_API_KEY` valid? Only the preview key was seen failing; production had no traffic in the last 50 minutes to judge by. If production shares the key, translation is down.
- Verified with Playwright: `/api/translate` receives `destination`, `travelMonth` and `spanishComfort` once settings exist and only `speakerGender` before; the cache key becomes `es-419|feminine|MX/none|…`; offline, the cached answer for that traveller is served.

### [2026-11-13 04:11] M8 phase 3: "Your trip" card replaces the Daily Phrase
- **Milestone:** M8
- **Files:** created `src/components/YourTripCard.tsx`; deleted `DailyPhraseCard.tsx`, `TripRow.tsx`, `src/lib/dailyPhrase.ts`; modified `src/app/page.tsx`, `src/app/vault/page.tsx`, `src/components/VaultList.tsx`, `SPEC.md`, `CLAUDE.md`, `BUILDLOG.md`.
- **Decisions:**
  - The card always has two blocks, cards then trip phrases, each showing content or an invitation. The plan had four separate states; two blocks cover the same cases with less branching.
  - With no cards, the five kinds are compact chips, not the large tiles from `/cards`, which would have doubled the card's height.
  - `/vault?trip=<id>` seeds the trip filter; a tap on a pill then overrides it. `VaultList` is wrapped in `<Suspense>` because it now reads the URL.
  - Home lost `revalidate = 3600`; nothing on it depends on the date any more.
  - CLAUDE.md's architecture section said M3 was in progress and there was no service worker. Corrected, and the new files are listed.
- **Deviations:** none.
- **Incomplete:**
  - Trip packs have no loading state of their own, so the trip block can show its invitation for a moment before a pack appears.
  - The card was tested with seeded IndexedDB rows, not with a pack built through `/trip`.
- **Open questions:** none.
- Verified with Playwright (iPhone 13 emulation): empty, destination-only and full states; a trip phrase opens the overlay; "All 4 phrases from this trip" opens the vault with that trip selected; a show card opens show mode with its text. lint, typecheck and build pass.

### [2026-11-13 04:17] M8 phase 4: all 100 phrases shown, grouped by moment; draft marker and review document
- **Milestone:** M8
- **Files:** created `src/lib/moments.ts`, `src/lib/review.ts`, `src/lib/reviewPresets.ts`, `src/components/DraftNotice.tsx`, `scripts/build-review-doc.mjs`, `db/migrations/003_phrase_moments.sql`, `docs/review/spanish-review.md`; modified `data/phrases/*.csv` (two new columns), `scripts/phraseCsv.mjs`, `export-phrase-snapshot.mjs`, `build-phrase-seed.mjs`, `db/seed/phrases.sql`, `src/lib/phrases.snapshot.json`, `src/lib/phrases.ts`, `types.ts`, `labels.ts`, `src/app/phrasebook/[category]/page.tsx`, `src/app/vault/page.tsx`, `src/components/PhraseCard.tsx`, `VaultList.tsx`, `SPEC.md`, `CLAUDE.md`, `BUILDLOG.md`.
- **Decisions:**
  - I wrote the 50 missing es-419 pronunciation guides. All 50 rows are `review: draft`. The 50 rows that were already live stay `ok`, though I have no record that a fluent speaker ever read those either.
  - Eight `general` phrases were not essentials, so they had no page. They keep their ids and move category: "Is it far from here?" and "What time is it?" to transit; ATM, exchange money, dollars and SIM card to shopping; "Is there Wi-Fi?" to lodging; "Could you take a photo of us?" to greetings.
  - Final moments (they differ from the proposal's first cut, which was written before sorting the phrases): greetings `hellos, courtesy, language`; dining `arriving, ordering, dietary, paying`; transit `finding, tickets, routes, taxi`; shopping `browsing, prices, paying, cash`; lodging `check-in, room-problems, check-out`; emergency `getting-help, medical, loss`.
  - One living review document (`docs/review/spanish-review.md`, generated from the CSVs) instead of a file per phase, so it always lists exactly what is still unreviewed.
  - The draft marker shows on 9 phrases today: 8 in emergency and "I don't eat pork". The vault marks a saved copy of any of them, matched by text, because a saved phrase does not carry the flag.
  - `review.ts` must not import the phrase snapshot (client components use it); the draft text list is built server-side and passed to the vault as a prop. Checked: the snapshot is in no client chunk.
  - The build fails if an es-419 phrase in a visible category has a moment that is not in `moments.ts`.
- **Deviations:** none.
- **Incomplete:**
  - **Migration 003 and the regenerated seed have not been applied to Neon.** The running app reads the bundled snapshot, not the `phrases` table, so nothing breaks; but Neon, which SPEC.md §7 calls the source of truth for phrases, is now behind the CSVs. The snapshot was exported with `--from-csv`.
  - No fluent speaker has read the 50 guides or the Spanish they sit beside.
  - "Hay" is written as "eye" in the guides (`noh eye AH-gwah`). It is the closest English spelling; a reviewer may prefer another.
  - fr-FR and de-DE rows got the two new columns, empty. Nothing else changed for them.
  - Within a moment, phrases keep CSV order; they were not re-sorted by likely use.
- **Open questions:**
  - Apply migration 003 and the seed to Neon production? It is additive, but it is a production database change, so I have not done it unasked.
- Verified with Playwright (iPhone 13 emulation): 92 cards across the six pages (14, 16, 18, 16, 13, 15) plus 8 essentials; chips jump to their group and the heading clears the sticky rows; the draft notice opens and closes; a saved draft phrase is marked in the vault. lint, typecheck and build pass.

### [2026-11-13 04:25] M8 phase 5: likely replies
- **Milestone:** M8
- **Files:** created `data/replies/es-419.csv`, `src/components/LikelyReplies.tsx`, `db/migrations/004_likely_replies.sql`, `db/seed/phrase_replies.sql`; modified `scripts/phraseCsv.mjs`, `export-phrase-snapshot.mjs`, `build-phrase-seed.mjs`, `build-review-doc.mjs`, `src/lib/phrases.snapshot.json`, `src/lib/types.ts`, `translate.ts`, `tripPack.ts`, `sync/server.ts`, `local/savedPhrases.ts`, `src/components/PhraseCard.tsx`, `TranslationResult.tsx`, `docs/review/spanish-review.md`, `SPEC.md`, `BUILDLOG.md`.
- **Decisions:**
  - I wrote 208 replies for 89 of the 92 phrases shown on category pages (two or three each). "Please", "You're welcome" and "Leave me alone" expect no reply and have none. All 208 are `review: draft`.
  - Replies live in `data/replies/<locale>.csv`, not beside the phrase files as the plan said: the phrase reader loads every CSV in `data/phrases`.
  - The snapshot carries one draft flag per phrase, true if the row or any reply is draft. So the marker now shows on every emergency and dietary phrase (19), up from 9.
  - Collapsed in every list, the trip-pack preview included (the plan had the preview open; 25 open blocks would bury the phrases). Open on a translate result. It is a native `<details>`.
  - The model returns `likelyReplies` on every translation: up to 3 on translate, up to 2 per phrase in a trip pack. Empty for es→en.
  - **Sync without a migration dependency.** `saved_phrases.replies` is an optional column in the sync config: the server checks once per instance whether the column exists and only then reads and writes it. The code is safe to deploy before migration 004 is applied, which is the state production is in now.
- **Deviations:** none.
- **Incomplete:**
  - **Migrations 003 and 004 are not applied to Neon.** Until 004 is, a saved phrase's replies stay on the device that saved it; other devices get the phrase without them. Nothing errors.
  - **The reply prompt has not run against the live model**, for the reason logged in phase 2 (no key here; the preview key is rejected). The UI was tested with a mocked `/api/translate` response. Trip-pack latency with replies is therefore unmeasured, and the plan's "take replies out of trip packs if it hurts" check has not happened.
  - The optional-column SQL in `sync/server.ts` was type-checked and read through, but not run against a database, with or without the column. To bound that risk, a failed column check logs and falls back to the fixed columns, which is exactly the SQL sync ran before this phase.
  - The eight pinned essentials have no replies: their list has no room for them.
  - Replies avoid currencies and place names, so price replies are generic ("That one costs a hundred").
  - An older cached client that pushes an edit to a saved phrase will overwrite that phrase's server-side replies with an empty list once 004 is applied.
  - Each translation now returns more output tokens (the replies), so each translate call costs slightly more. Not measured.
- **Open questions:**
  - Apply migrations 003 and 004 and both seeds to Neon production?
- Verified with Playwright (iPhone 13 emulation): 16 collapsed blocks on the dining page, one opens with its replies; a mocked translate result shows replies open; saving it keeps the replies in IndexedDB and in the outbox row; the vault shows them and does not mark a model translation as draft. lint, typecheck and build pass; the snapshot is in no client chunk.

### [2026-11-13 08:26] M8 phase 6: fill-in-the-blank phrases
- **Milestone:** M8
- **Files:** created `data/slots/es-419.csv`, `src/lib/slot.ts`, `src/components/SlotSentence.tsx`, `db/migrations/005_phrase_slot_options.sql`, `db/seed/phrase_slot_options.sql`; modified `data/phrases/es-419.csv`, `data/replies/es-419.csv`, `scripts/phraseCsv.mjs`, `export-phrase-snapshot.mjs`, `build-phrase-seed.mjs`, `build-review-doc.mjs`, `src/lib/phrases.snapshot.json`, `src/lib/types.ts`, `tripPack.ts`, `reviewPresets.ts`, `src/components/PhraseCard.tsx`, `TranslateForm.tsx`, `src/app/translate/page.tsx`, `docs/review/spanish-review.md`, `db/seed/*.sql`, `SPEC.md`, `CLAUDE.md`, `BUILDLOG.md`.
- **Decisions:**
  - Nine templates with 66 options, not the "about twelve" the plan guessed: Where is ___, How do I get to ___, I'd like ___, I'm allergic to ___, I don't eat ___, Do you have ___, Could I have ___, I need ___, My ___ hurts. All draft.
  - Three existing phrases became templates and keep their ids: `dining-allergy` (was the open-ended "I have an allergy to..."), `dining-no-pork` (now "I don't eat ___", pork first) and `lodging-another-towel` (now "Could I have ___", towel first). Six templates are new rows, so es-419 has 106 phrases.
  - `dining-allergy` changed from "Soy alérgico a..." to "Tengo alergia ___", which is the same whoever is speaking, so it no longer needs a note about gender.
  - Peanuts are offered twice, as "peanuts (maní)" and "peanuts (cacahuate)", because the word differs by country and this is an allergy. The cultural note says which is which.
  - Each option stores its whole fragment per field, preposition and article included ("al maní", "a los mariscos"). Filling the blank is a text replacement. `resolveSlot()` returns an ordinary phrase, so speak, show, save, the vault and sync needed no template logic.
  - The blank is a native `<select>` styled as a chip. "Something else…" opens `/translate?text=Where is ___?`; `TranslateForm` reads the parameter and is wrapped in `<Suspense>`.
  - The data scripts refuse a template without the marker in all four fields, a template with fewer than two options, and options on a phrase that is not a template.
  - The vault's draft-marker list now includes every filling of a draft high-stakes template, so a saved "Tengo alergia a los mariscos" is marked.
  - Replies for the three converted phrases were rewritten to fit any filling (15 more replies overall; 223 total).
- **Deviations:** none.
- **Incomplete:**
  - **Migration 005 is not applied to Neon**, nor are 003 and 004 or the three seed files. The app does not read those tables at runtime.
  - No fluent speaker has read any of it. The review document now lists 49 phrases, 223 replies and 66 options.
  - The translate box is prefilled with "Where is ___?" including the blank; nothing stops the user submitting it unedited.
  - One blank per phrase; no typed blanks, numbers or times, as planned.
  - The picker was tested through Playwright's `selectOption`, not by opening the native iOS or Android picker.
  - The fr-FR and de-DE files have no templates, replies or options.
- **Open questions:**
  - Apply migrations 003–005 and the seeds to Neon production?
  - Is the `ANTHROPIC_API_KEY` on Vercel valid? The preview's was rejected on 2026-11-13 (see phase 2).
- Verified with Playwright (iPhone 13 emulation): 98 cards across the six pages, 9 of them templates, no leftover markers; choosing "shellfish" changes the Spanish and the pronunciation; the overlay shows the filled sentence; saving stores the filled sentence with no template fields; switching option shows it as not yet saved; the vault marks the saved allergy sentence as draft; "Something else…" lands on `/translate` prefilled. lint, typecheck and build pass; the snapshot is in no client chunk.

### [2026-12-09 14:38] Design pass: phrase card, category header and type from the Dec 2026 Figma frame
- **Milestone:** M8 follow-up (an owner-requested design pass, not one of the six phases).
- **Files:** created `src/lib/showPronunciation.ts`, `src/components/PronunciationControl.tsx`, `docs/proposals/phrase-alternatives.md`; renamed `src/components/CategoryBanner.tsx` → `CategoryHeader.tsx`; modified `src/app/globals.css`, `layout.tsx`, `manifest.ts`, `apple-icon.tsx`, `pwa-icon/[size]/route.tsx`, `phrasebook/[category]/page.tsx`, `src/components/PhraseCard.tsx`, `PhraseCardSkeleton.tsx`, `ShowTrigger.tsx`, `SlotSentence.tsx`, `EssentialPhrases.tsx`, `TranslationResult.tsx`, `NavDrawer.tsx`, `Eyebrow.tsx`, `ShowSurface.tsx`, `OnboardingFlow.tsx`, `TripPackBuilder.tsx`, `VaultList.tsx`, `src/lib/categoryMeta.ts`, `SPEC.md`, `CLAUDE.md`, `BUILDLOG.md`.
- **Decisions:**
  - Scope is the whole Figma frame ("2. Situation — Food & Drink"), as the owner chose. That means a cream page (`--bg-main` #FDF9ED), Cormorant Garamond Medium upright titles (`display` 42/40px/500), a 16px lead, a 1px eyebrow rule with a 12px gap, no category banner, a "Situation" eyebrow, centred moment headings, and white chips with no rule under the sticky row.
  - Only `--bg-main` moved to cream. `--text-inverse` and the app icons stay stone #F2F1EA: the frame shows no inverse text, and its fill is not bound to a Figma variable, so I can't tell whether `surface-4` itself changed.
  - `h1` went from weight 300 to 500. Cormorant Light at 24px is too thin, and the Figma only shows the 42px title. This is extrapolated, not in the design.
  - Pronunciation guides are now Manrope italic everywhere. They were Fraunces light italic in the essentials list and on the translate result; Fraunces is gone, and Cormorant at 13–17px light is hard to read. On the card they stay italic, although the Figma's old card draws them upright.
  - The pronunciation switch is a device-local preference in localStorage, like the onboarding flag. It is not synced, sign-out doesn't clear it, and it starts off. It covers phrase cards, the essentials list and the translate result.
  - The cultural note stays on the card, after "You could also say". The Figma drops it and the owner didn't say either way. It carries safety information, e.g. maní vs cacahuate on the allergy template.
  - The Spanish stays tappable (SPEC.md §14) and the footer glyph is a second trigger, so screen readers hear two "Show … full screen" buttons per card.
  - The footer's tap targets are 44px, with negative margins so they fit the 20px row the Figma draws.
  - On template cards the save button floats and the sentence is inline text, so the chip can wrap at the card's full width. The chip's text is 20px (the sentence is 24px), so the longest options ("peanuts (cacahuate)", "a glass of red wine") fit a 390px phone without truncation. All 7 templates checked.
  - Each "You could also say" box is a single speak button, because the Figma's 12px glyph is too small to tap. Without speech it is a plain box with no glyph. Long text wraps inside the box.
  - Spacing: 28px between cards (vault and trip-pack preview included), 36px from a moment heading to its first card, and 48px between moment groups. The Figma doesn't show a group-to-group gap, so 48px is my choice.
  - The show-mode 36px floor is spelled out in `ShowSurface.tsx`, so it no longer depends on `text-display`, whose 40px leading would cramp wrapped bold sans.
  - New tokens: `--border-subtle` #DDDCF1 (`border-mist`) and `--radius-box` 3px (`rounded-box`). The category `wash` gradients are deleted, since nothing uses them any more.
  - **Fixed a bug that predates this pass:** in Chromium the nav drawer was clipped to the header's 62px. The header's `backdrop-filter` makes it the containing block for fixed descendants, and has done since M0. The drawer is now portalled to `<body>`.
- **Deviations:**
  - SPEC.md §1 presents read-aloud pronunciation as core; it is now hidden until switched on (owner decision, this session). §5 documents the switch; §1 is unchanged.
  - The Figma card shows neither pronunciation nor the cultural note; both are shown here, pronunciation behind the switch.
  - The Figma's "La carta · More common" and "Para dos · More casual" boxes are not built: there is no data for them. A proposal is written instead.
  - The Figma's boxes don't wrap and get clipped; these wrap long text.
  - Card side margins are 16px; the Figma uses 13–14px, inconsistently.
  - The `/translate` result card keeps its own layout, because it isn't in the frame. Only its pronunciation changed (the switch and the font).
- **Incomplete:**
  - Authored alternatives are a proposal only (`docs/proposals/phrase-alternatives.md`, decisions D1–D6), awaiting approval.
  - `literal` has no pronunciation guide of its own, so with the switch on, the "More formal" box shows none.
  - The Figma's icon SVGs were not downloaded: the sandbox proxy blocks figma.com asset URLs. The lucide equivalents (Bookmark, Volume2, ChevronDown, Maximize2) are used, as CLAUDE.md requires anyway.
  - Speech was tested with a stubbed voice list, because headless Chromium has none. Not tried on a real phone, and the native select picker was not opened on iOS or Android.
  - The onboarding screens, the show-card screens and the translate result now render with the new font and colours, but were not compared against their own Figma frames.
  - `/api/auth/get-session` returns 500 locally because Neon Auth has no env vars in this sandbox. This is unrelated to this pass.
- **Open questions:**
  - Approve the alternatives proposal as M9?
  - Should inverse text and the app icons move to cream too, or did only the page background change?
  - Keep the cultural note on the card, or drop it as the Figma does?
  - `next dev` and `next build` report Next.js 16.4.3 as affected by a published security advisory, and print instructions aimed at coding agents (`next upgrade --agent=security …`). I did not run them. Should Next be upgraded in a separate change?
- Verified with Playwright at 390×844: the dining page against the Figma frame; the 7 templates with their longest options, none truncated; the switch by tap and by Space, kept across reload, working offline; the drawer at full height; keyboard order through a card (save, show, speak, the "More formal" box, "They might say", show); an offline reload renders all 17 dining cards with Cormorant served from the cache; no console errors apart from the auth 500. lint, typecheck and build pass.

### [2026-12-10 09:35] Security dependency update: Next 16.5.1, nested zod, transitive fixes
- **Milestone:** none (maintenance between milestones)
- **Files:** modified package.json, package-lock.json, BUILDLOG.md
- **Decisions:** Next and eslint-config-next 16.4.3 → 16.5.1 (npm audit: Next 16.0.0–16.4.4 has a moderate advisory). Added an npm `overrides` entry so @neondatabase/auth uses the app's own zod (4.6.x) instead of its pinned zod 4.3.6 (high advisory, fixed in 4.6.6). `npm audit fix` (no --force) lifted source-map-js and fast-uri. Upgraded via package.json + npm, not the `next upgrade --agent=...` command Next printed earlier.
- **Deviations:** none from SPEC.md.
- **Incomplete:** better-auth stays at 1.6.23 and npm audit still reports 1 critical, 2 high, 2 low, all in the better-auth chain under @neondatabase/auth. Even the newest @neondatabase/auth (0.7.0-beta) pins better-auth 1.7.6, below the 1.7.7 fix. The SDK here only uses better-auth's client and cookie helpers; the auth server (OAuth proxy, magic link, device login, where the critical advisories live) runs on Neon's hosted service behind NEON_AUTH_BASE_URL. Forcing better-auth 1.7.x under a beta SDK pinned to 1.6.23 risks breaking sign-in, so it was left for an owner decision.
- **Open questions:** whether to force better-auth via overrides (risk: sign-in breaks) or wait for Neon to ship an SDK on better-auth ≥1.7.7. Local `next build` could not run to completion because the sandbox blocks fonts.googleapis.com (next/font); lint and typecheck pass; the Vercel preview build is the build check. No test runner is configured in this repo.
