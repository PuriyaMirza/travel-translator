# Proposal: "You could also say": authored alternatives

Status: **proposed 2026-12-09, not approved.** Nothing in this file is built.

The Dec 2026 design pass (Figma: Dialog — User Flows › "2. Situation — Food & Drink") gave the phrase card a "You could also say" row: boxed alternatives, each with a speaker glyph and a label saying how it differs. The card shipped with the one alternative the data already has: `literal`, labelled "More formal". This proposal covers the alternatives the design shows that the data does not have.

| In the Figma | Kind | In the data today |
|---|---|---|
| ¿Podría ver el menú? · More formal | the `literal` field | yes, shipped |
| La carta · More common | a more common word | only as prose in `culturalNote` |
| Para dos · More casual | a shorter, relaxed form | no |

**Mission test (SPEC.md §1).** An alternative passes when it is something this traveller might actually need to say: a shorter form when they are flustered, the word the locals use, a politer form for an official. It fails when it is a synonym list. Synonym lists are how a language course teaches, and the app is not a course. The rules below exist to keep it on the right side of that line: few alternatives, each one a complete thing to say, none written as padding.

---

## 1. Decisions needed from the owner

Recommendations are first.

| # | Decision | Recommendation | Why |
|---|---|---|---|
| D1 | Build this, and under which name? | **Yes, as M9.** | M8 is complete. M7 (menu scan) is still only a proposal. Milestone numbers are names, not an order. |
| D2 | A word ("La carta") or a whole sentence ("¿Me da la carta, por favor?")? | **Whole sentences.** | A traveller can say a sentence as written. A word swap leaves them to build the sentence, which is assembling Spanish from parts (SPEC.md §14). The label still says why it differs: "More common". |
| D3 | Alternatives on fill-in-the-blank templates? | **No, not in this version.** | Every slot option would need a fragment per alternative. That multiplies the authoring for little gain. |
| D4 | What happens to a cultural note that an alternative now covers? | **Edit the note so it explains and the alternative supplies the words.** Example: the note becomes "Both are understood everywhere," and "¿Me da la carta, por favor?" becomes the alternative. | The same fact should not appear twice on one card. |
| D5 | Should the model return alternatives on `/translate` and in trip packs? | **Yes: at most 2 on a translation, at most 1 per trip-pack phrase, with latency measured.** | Without them, translated and saved phrases would show a different card from presets. The trip-pack cap follows the likely-replies precedent (SPEC.md §14). |
| D6 | Pronunciation for alternatives? | **Yes, authored with each alternative, and shown in the box when the pronunciation switch is on.** Also add one for `literal` (`literal_pronunciation`), which has none today. | The traveller may say these, so they need the same help as the main line. |

---

## 2. Design

### Data

```ts
/** Permanent slugs, like category slugs (SPEC.md §2 rule 3). Labels live in labels.ts. */
export const ALTERNATIVE_KINDS = ["common", "casual", "formal"] as const;

interface PhraseAlternative {
  kind: AlternativeKind;   // "More common" / "More casual" / "More formal"
  text: string;            // a complete utterance in the locale's language
  pronunciation: string;
}

Phrase.alternatives?: PhraseAlternative[];  // authored: at most 2
```

- `literal` keeps the "More formal" box whenever it differs from `natural`. An authored `formal` alternative is allowed only when `literal` equals `natural`, so a card never shows two formal options.
- Box order: authored alternatives in `sort_order`, then `literal`. This matches the Figma.

### Storage and scripts

- `data/alternatives/<locale>.csv`: `phrase_id, sort_order, kind, text, pronunciation, review`.
- Table `phrase_alternatives` (migration 006), keyed `(phrase_id, locale, sort_order)`, with a foreign key to `phrases`, built the same way as `phrase_replies`.
- The snapshot carries the alternatives. `build-phrase-seed.mjs` and `export-phrase-snapshot.mjs` refuse, at build time:
  - an alternative that names a missing phrase;
  - an unknown `kind`;
  - more than 2 per phrase;
  - text equal to the phrase's `natural` or `literal`;
  - an empty pronunciation;
  - any alternative on a template.
- `build-review-doc.mjs` lists them. All start as `draft`.

### Model output

- The `/api/translate` schema gains `alternatives` (0–2) and the trip-pack schema gains it too (0–1). Prompt rule, a variable and never a hardcoded country: *"Fill alternatives only with something a traveller might genuinely say instead, such as the more common word in {{DESTINATION_NAME}} or a shorter relaxed form. Each one is a complete sentence. Leave it empty when there is nothing worth saying differently. Never paraphrase for its own sake."*
- The route handlers validate `kind`, drop alternatives that duplicate `natural` or `literal`, and cap the count. Translations into English (es→en) return none.
- Cost: a few dozen output tokens per translation. `scripts/eval-translate.mjs` gains the field, so the owner can read results across destinations before the change ships.

### Saved phrases

- `SavedPhrase.alternatives?` in IndexedDB, and `saved_phrases.alternatives jsonb` (migration 007). Sync treats the column as optional and checks once per server instance that it exists, as it already does for `replies`.
- Show cards get none.

### UI

- The "You could also say" row already renders a list. It scrolls sideways once the boxes pass the card's width.
- When the pronunciation switch is on, each box shows its guide under the label.

---

## 3. Phases

1. **Presets.** CSV, migration 006, scripts, snapshot, card rendering. Author es-419 alternatives only where they pass the mission test. I expect about 30–50 of the 106 phrases, not all of them. Edit the cultural notes the alternatives now cover (D4). Regenerate the review document.
2. **Model.** Translate and trip-pack schemas, prompt rules, route validation, and an eval run for the owner to read.
3. **Saved phrases.** IndexedDB field, migration 007, the optional sync column.

Each phase gets lint, typecheck, build, a Playwright run at phone size and an offline check before the next one starts (SPEC.md §14, "Verification").

## 4. Risks

- **Review load.** Phase 1 adds roughly 40–100 lines of draft Spanish to the review document, which already lists 49 phrases, 223 replies and 66 options.
- **Padding.** The model may invent alternatives to fill the field. The prompt, the empty-is-fine rule and the eval are the guard.
- **Card height.** Each box adds about 60px to a list SPEC.md §5 calls dense. The row scrolls sideways rather than wrapping, so more boxes do not make the card taller.

## 5. Proposed SPEC.md text (lands only on approval)

> ### You could also say (M9)
>
> A phrase may carry up to two authored alternatives (`data/alternatives/<locale>.csv`, `phrase_alternatives`), each a complete utterance with a `kind` (`common`, `casual`, `formal`; labels in `labels.ts`) and a pronunciation guide. `literal` fills the "More formal" box whenever it differs from `natural`; an authored `formal` alternative is allowed only when it doesn't. Templates have none. The card lists authored alternatives first, then `literal`; each box speaks its text, and shows its pronunciation when the pronunciation switch is on. `/api/translate` returns up to two and the trip pack up to one per phrase, only when there is something a traveller would genuinely say instead. Saved phrases keep them (`saved_phrases.alternatives`, optional in sync like `replies`). Every authored row starts as `draft` and appears in the review document.
