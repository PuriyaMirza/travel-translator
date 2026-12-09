"use client";

import { useMemo, useState } from "react";
import { Volume2 } from "lucide-react";
import { showsDraftNotice } from "@/lib/review";
import { useShowPronunciation } from "@/lib/showPronunciation";
import { resolveSlot } from "@/lib/slot";
import type { Phrase } from "@/lib/types";
import { useSpeech } from "@/lib/useSpeech";
import { DraftNotice } from "./DraftNotice";
import { LikelyReplies } from "./LikelyReplies";
import { SaveButton } from "./SaveButton";
import { ShowTrigger, canShow } from "./ShowTrigger";
import { SlotSentence } from "./SlotSentence";
import { SpeakButton } from "./SpeakButton";

/** Another way to say the phrase, with how it differs ("More formal"). */
interface Alternative {
  id: string;
  text: string;
  label: string;
}

/**
 * One phrase in the list (Figma: Dialog — User Flows › "2. Situation — Food &
 * Drink", Dec 2026). Top to bottom: what you want to say, in English, with
 * the save button; a rule; what to say, with the speak button; other ways to
 * say it; the cultural note; then "They might say" and the show-full-screen
 * glyph. Everything needed at a counter is visible without a tap (SPEC.md §5).
 *
 * `natural` is the main line because it is what a native speaker would
 * actually say. `literal` appears under "You could also say" as the more
 * formal option, and only when it differs, so the card does not repeat itself.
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
  const showPronunciation = useShowPronunciation();

  // A fill-in-the-blank template (SPEC.md §14) renders as the sentence with
  // the chosen option filled in. Everything below — speak, show, save — works
  // on that finished sentence, so none of it needs to know about templates.
  const options = given.slot?.options;
  const [optionId, setOptionId] = useState(options?.[0]?.id);
  const option = options?.find((o) => o.id === optionId) ?? options?.[0];
  const phrase = useMemo(() => (option ? resolveSlot(given, option) : given), [given, option]);

  // Absent on presets (always Spanish); translation results are
  // bidirectional, so an es->en result must not be read or marked as Spanish.
  const language = phrase.targetLanguage ?? "es";

  // The only alternative the data has today is the literal form. Authored
  // alternatives ("More common", "More casual") are a proposal:
  // docs/proposals/phrase-alternatives.md.
  const alternatives: Alternative[] =
    phrase.literal !== phrase.natural ? [{ id: "literal", text: phrase.literal, label: "More formal" }] : [];

  const replies = phrase.replies ?? [];
  const showable = canShow(phrase);

  return (
    <article className="flex flex-col gap-6 rounded-card border border-hairline bg-card p-7 shadow-soft">
      {/* What the traveller wants to say, in their words. The draft marker
          flags high-stakes text no fluent speaker has checked yet (SPEC.md §14). */}
      {options && option ? (
        // A template floats the save button so the sentence, chip included,
        // can wrap beneath it and use the card's full width.
        <div className="flow-root">
          <SaveButton phrase={phrase} className="float-right ml-3.5" />
          <SlotSentence template={given.sourceText} options={options} value={option.id} onChange={setOptionId}>
            {draftNotice && <DraftNotice className="ml-1 align-middle" />}
          </SlotSentence>
        </div>
      ) : (
        <div className="flex items-center gap-3.5">
          <div className="flex min-w-0 flex-1 items-center gap-1">
            <p className="min-w-0 text-[24px] leading-[1.2] text-ink">{phrase.sourceText}</p>
            {draftNotice && <DraftNotice />}
          </div>
          <SaveButton phrase={phrase} />
        </div>
      )}

      <hr className="border-hairline" />

      {/* What to say. The phrase is the control: tap it to show it full screen. */}
      <div className="flex items-start gap-4">
        <ShowTrigger phrase={phrase} variant="plain" className="min-w-0 flex-1">
          <span lang={language} className="block text-[24px] leading-[1.2] font-semibold text-ink">
            {phrase.natural}
          </span>
          {showPronunciation && phrase.pronunciation && (
            <span className="text-small mt-1 block text-muted italic">{phrase.pronunciation}</span>
          )}
        </ShowTrigger>
        <SpeakButton
          onSpeak={() => speak(phrase.id, phrase.natural, language)}
          isSpeaking={speakingId === phrase.id}
          supported={supported}
          label={phrase.natural}
        />
      </div>

      {alternatives.length > 0 && (
        <div className="flex flex-col gap-3">
          <p className="text-small font-semibold text-brand">You could also say</p>
          {/* One row that scrolls sideways once there is more than fits. */}
          <ul className="flex gap-4 overflow-x-auto">
            {alternatives.map((alternative) => {
              const speakId = `${alternative.id}:${phrase.id}`;
              return (
                <li key={alternative.id} className="max-w-full shrink-0">
                  <AlternativeBox
                    alternative={alternative}
                    lang={language}
                    supported={supported}
                    isSpeaking={speakingId === speakId}
                    onSpeak={() => speak(speakId, alternative.text, language)}
                  />
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {phrase.culturalNote && <p className="text-small text-muted">{phrase.culturalNote}</p>}

      {(replies.length > 0 || showable) && (
        // The negative margins let both 44px tap targets overhang the 20px
        // row the design draws, so the card keeps its spacing.
        <div className="flex items-start gap-2.5">
          <div className="-my-3 min-w-0 flex-1">
            {/* Behind one tap in a list, so the list stays scannable (SPEC.md §14). */}
            {replies.length > 0 && <LikelyReplies phraseId={phrase.id} replies={replies} lang={phrase.locale} />}
          </div>
          {showable && <ShowTrigger phrase={phrase} variant="glyph" className="-my-3 -mr-[15px]" />}
        </div>
      )}
    </article>
  );
}

/**
 * One "You could also say" option: the words, a speaker glyph, and how it
 * differs. The whole box reads it aloud, so the tap target is the box, not
 * the 12px glyph. Without speech it is a plain box.
 */
function AlternativeBox({
  alternative,
  lang,
  supported,
  isSpeaking,
  onSpeak,
}: {
  alternative: Alternative;
  lang: string;
  supported: boolean;
  isSpeaking: boolean;
  onSpeak: () => void;
}) {
  const body = (
    <>
      <span className="flex items-center gap-2">
        <span lang={lang} className="text-[16px] leading-[19.6px] font-medium">
          {alternative.text}
        </span>
        {supported && (
          <Volume2 aria-hidden className={isSpeaking ? "size-3 shrink-0 animate-pulse" : "size-3 shrink-0"} />
        )}
      </span>
      <span className="text-[12px] leading-[19.6px]">{alternative.label}</span>
    </>
  );
  const box = "flex flex-col items-start gap-1 rounded-box border border-mist px-4 py-2 text-left text-brand";

  if (!supported) return <div className={box}>{body}</div>;

  return (
    <button
      type="button"
      onClick={onSpeak}
      className={`${box} transition hover:bg-sand/60 active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100`}
    >
      {body}
      <span className="sr-only">{isSpeaking ? ", stop reading" : ", read aloud"}</span>
    </button>
  );
}
