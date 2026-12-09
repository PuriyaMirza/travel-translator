"use client";

import { useShowPronunciation } from "@/lib/showPronunciation";
import type { Phrase } from "@/lib/types";
import { useSpeech } from "@/lib/useSpeech";
import { Eyebrow } from "./Eyebrow";
import { ShowTrigger } from "./ShowTrigger";
import { SpeakButton } from "./SpeakButton";

/**
 * Pinned repair phrases on the home screen.
 *
 * Deliberately denser than PhraseCard: this is for the moment a conversation
 * stalls, so all eight fit on one phone screen with Spanish, English and a
 * speak button visible without a tap, plus pronunciation when the traveller
 * has switched it on (SPEC.md §5). No literal or cultural note — those belong
 * on the full card, not here. Tapping a phrase shows it full screen
 * (SPEC.md §14).
 *
 * Not in the Stamp blues Figma frames (it shipped after them); styled to match
 * the outlined tiles and the eyebrow-only section headings there.
 */
export function EssentialPhrases({ phrases }: { phrases: Phrase[] }) {
  const { speak, speakingId, supported } = useSpeech();
  const showPronunciation = useShowPronunciation();

  return (
    <section aria-labelledby="essentials" className="space-y-[18px]">
      <Eyebrow as="h2" id="essentials">
        When you&apos;re stuck
      </Eyebrow>

      <ul className="divide-y divide-hairline rounded-card border border-ink">
        {phrases.map((phrase) => {
          const language = phrase.targetLanguage ?? "es";
          return (
            <li key={phrase.id} className="flex items-center gap-3 px-[18px] py-3 text-ink">
              <ShowTrigger phrase={phrase} className="min-w-0 flex-1">
                <span lang={language} className="block text-[15px] leading-5 font-bold">
                  {phrase.natural}
                </span>
                <span className="block text-[13px] leading-[18px]">{phrase.sourceText}</span>
                {showPronunciation && phrase.pronunciation && (
                  <span className="block text-[13px] leading-[18px] text-muted italic">{phrase.pronunciation}</span>
                )}
              </ShowTrigger>
              <SpeakButton
                className="size-10"
                onSpeak={() => speak(phrase.id, phrase.natural, language)}
                isSpeaking={speakingId === phrase.id}
                supported={supported}
                label={phrase.natural}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
