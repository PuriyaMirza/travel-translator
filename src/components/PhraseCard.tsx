"use client";

import { useMemo, useState } from "react";
import { showsDraftNotice } from "@/lib/review";
import { resolveSlot } from "@/lib/slot";
import type { Phrase } from "@/lib/types";
import { useSpeech } from "@/lib/useSpeech";
import { cn } from "@/lib/utils";
import { DraftNotice } from "./DraftNotice";
import { LikelyReplies } from "./LikelyReplies";
import { SaveButton } from "./SaveButton";
import { ShowTrigger, canShow } from "./ShowTrigger";
import { SlotSentence } from "./SlotSentence";
import { SpeakButton } from "./SpeakButton";

/** The card's two headline lines: the English and the Spanish, same size. */
const LINE = "text-[24px] leading-[29px]";

/**
 * One phrase in the list (Figma: "Situation — Food & Drink").
 *
 * The English leads, large and light, with Save beside it; a rule; then the
 * Spanish, bold, with Speak beside it. The pronunciation guide is not on the
 * card: it shows in the full-screen view, which the Spanish and the expand
 * icon both open (SPEC.md §14).
 *
 * `literal` only appears when it differs from `natural`, as the more formal
 * thing you could also say, so the card does not repeat itself.
 */
export function PhraseCard({
  phrase: given,
  draftNotice = showsDraftNotice(given),
}: {
  phrase: Phrase;
  /** Show the "still a draft" marker. Defaults to the phrase's own flag; the vault passes it for saved copies. */
  draftNotice?: boolean;
}) {
  const { speak, speakingId, supported } = useSpeech();

  // A fill-in-the-blank template (SPEC.md §14) renders as the sentence with
  // the chosen option filled in. Everything below — speak, show, save — works
  // on that finished sentence, so none of it needs to know about templates.
  const options = given.slot?.options;
  const [optionId, setOptionId] = useState(options?.[0]?.id);
  const option = options?.find((o) => o.id === optionId) ?? options?.[0];
  const phrase = useMemo(() => (option ? resolveSlot(given, option) : given), [given, option]);

  const showLiteral = phrase.literal !== phrase.natural;
  // Absent on presets (always Spanish); translation results are
  // bidirectional, so an es->en result must not be read or marked as Spanish.
  const language = phrase.targetLanguage ?? "es";
  const hasReplies = (phrase.replies?.length ?? 0) > 0;
  const literalSpeakId = `literal:${phrase.id}`;

  return (
    <article className="rounded-card border border-hairline bg-card px-7 pt-7 pb-4 shadow-soft">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 flex-1 items-start gap-1">
          {options && option ? (
            <SlotSentence
              template={given.sourceText}
              options={options}
              value={option.id}
              onChange={setOptionId}
              className={cn(LINE, "font-light text-ink")}
            />
          ) : (
            <p className={cn(LINE, "min-w-0 font-light text-ink")}>{phrase.sourceText}</p>
          )}
          {/* High-stakes text no fluent speaker has checked yet (SPEC.md §14). */}
          {draftNotice && <DraftNotice className="-my-1.5" />}
        </div>
        <SaveButton phrase={phrase} />
      </div>

      <hr aria-hidden className="my-6 border-hairline" />

      <div className="flex items-start justify-between gap-4">
        {/* The phrase is the control: tap it to show it full screen. */}
        <ShowTrigger phrase={phrase} variant="plain" className="min-w-0 flex-1">
          <span lang={language} className={cn(LINE, "block font-semibold text-ink")}>
            {phrase.natural}
          </span>
        </ShowTrigger>
        <SpeakButton
          onSpeak={() => speak(phrase.id, phrase.natural, language)}
          isSpeaking={speakingId === phrase.id}
          supported={supported}
          label={phrase.natural}
        />
      </div>

      {showLiteral && (
        <div className="text-small mt-5 text-muted">
          <p className="font-medium">You could also say:</p>
          <ul className="mt-2 list-disc pl-[18px]">
            <li>
              {supported ? (
                <button
                  type="button"
                  lang={language}
                  onClick={() => speak(literalSpeakId, phrase.literal, language)}
                  aria-label={`Read ${phrase.literal} aloud`}
                  className={cn(
                    "underline underline-offset-[3px] hover:text-ink",
                    speakingId === literalSpeakId && "text-ink",
                  )}
                >
                  {phrase.literal}
                </button>
              ) : (
                <span lang={language}>{phrase.literal}</span>
              )}{" "}
              (more formal)
            </li>
          </ul>
        </div>
      )}

      {phrase.culturalNote && (
        <p className="text-small mt-5 text-muted">
          <span className="font-semibold">Good to know: </span>
          {phrase.culturalNote}
        </p>
      )}

      {/* "They might say" on the left, the expand icon pinned right. The icon
          sits over the summary row so the opened list keeps the full width. */}
      {(hasReplies || canShow(phrase)) && (
        <div className="relative mt-3">
          {hasReplies ? (
            <LikelyReplies phraseId={phrase.id} replies={phrase.replies!} lang={phrase.locale} />
          ) : (
            <div aria-hidden className="h-11" />
          )}
          <ShowTrigger phrase={phrase} variant="glyph" className="absolute top-0 -right-3.5" />
        </div>
      )}
    </article>
  );
}
