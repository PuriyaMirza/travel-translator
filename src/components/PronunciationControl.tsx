"use client";

import { setShowPronunciation, useShowPronunciation } from "@/lib/showPronunciation";
import { cn } from "@/lib/utils";
import { Eyebrow } from "./Eyebrow";

/**
 * The pronunciation switch, in the nav drawer (SPEC.md §5, "Pronunciation
 * guides"). Off by default. A `role="switch"` button rather than a styled
 * checkbox: the thumb is a child element, which a checkbox can't hold.
 */
export function PronunciationControl() {
  const on = useShowPronunciation();

  return (
    <div className="mt-6">
      <Eyebrow tone="muted" className="mb-1">
        Pronunciation
      </Eyebrow>
      <div className="flex items-center justify-between gap-4">
        <p id="pronunciation-help" className="text-small text-muted">
          Show a sound-it-out guide under the Spanish, like <i>meh dah ehl meh-NOO</i>.
        </p>
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-label="Show pronunciation"
          aria-describedby="pronunciation-help"
          onClick={() => setShowPronunciation(!on)}
          // 44px tap target around a 48×28 track.
          className="group relative flex h-11 w-14 shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <span
            aria-hidden
            className={cn(
              "h-7 w-12 rounded-full border border-ink transition motion-reduce:transition-none",
              on ? "bg-charcoal" : "bg-card group-hover:bg-sand/60",
            )}
          />
          <span
            aria-hidden
            className={cn(
              "absolute top-1/2 left-[7px] size-5 -translate-y-1/2 rounded-full transition motion-reduce:transition-none",
              on ? "translate-x-[22px] bg-inverse" : "bg-ink",
            )}
          />
        </button>
      </div>
    </div>
  );
}
