"use client";

import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { SLOT_MARKER, blankSlot } from "@/lib/slot";
import type { SlotOption } from "@/lib/types";

/** The select value that means "none of these": not an option id. */
const OTHER = "__other";

/**
 * The English line of a fill-in-the-blank phrase (SPEC.md §14): the sentence
 * with its blank as a chip the user can change — "Where is [the bathroom ▾]?"
 * Set at the phrase card's 24px English size; the chip is part of the sentence.
 *
 * The chip is a native `<select>`, the same choice onboarding made: a phone
 * opens its own picker, and a screen reader gets a labelled control without
 * any custom listbox code.
 *
 * The last entry, "Something else…", leaves for `/translate` with the
 * sentence prefilled. That is the bridge from fixed content to the model,
 * and the one path here that needs signal.
 */
export function SlotSentence({
  template,
  options,
  value,
  onChange,
  children,
}: {
  /** The English template, containing the slot marker once. */
  template: string;
  options: SlotOption[];
  /** The chosen option's id. */
  value: string;
  onChange: (optionId: string) => void;
  /** Inline content after the sentence, such as the draft marker. */
  children?: React.ReactNode;
}) {
  const router = useRouter();
  const [before, after = ""] = template.split(SLOT_MARKER);
  // Whatever touches the blank ("?", ",") is glued to the chip, so it never
  // starts a line on its own.
  const glued = /^\S*/.exec(after)?.[0] ?? "";

  // Inline text, not flex: the sentence wraps word by word around the chip
  // and around the save button the card floats beside it. The chip's text is
  // a step smaller than the sentence so the longest options ("peanuts
  // (cacahuate)") fit a phone's width without truncating. A <div>, not a
  // <p>: `children` may carry a <dialog>, which a paragraph can't contain.
  return (
    <div className="text-[24px] leading-[1.2] text-ink">
      {before}
      <span className="inline-flex max-w-full items-center align-middle">
        <span className="relative inline-flex max-w-full">
          <select
            value={value}
            aria-label={`Choose what goes in the blank: ${blankSlot(template)}`}
            onChange={(event) => {
              // Not stored: the select snaps back to the current option while
              // the app navigates away.
              if (event.target.value === OTHER) {
                router.push(`/translate?text=${encodeURIComponent(blankSlot(template))}`);
                return;
              }
              onChange(event.target.value);
            }}
            className="min-h-11 max-w-full appearance-none truncate rounded-full border border-ink bg-sand/50 py-0.5 pr-9 pl-3.5 text-[20px] font-semibold text-ink focus:border-brand focus:outline-none"
          >
            {options.map((option) => (
              <option key={option.id} value={option.id}>
                {option.sourceText}
              </option>
            ))}
            <option value={OTHER}>Something else…</option>
          </select>
          <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-3 size-[18px] -translate-y-1/2 text-ink" />
        </span>
        {glued}
      </span>
      {after.slice(glued.length)}
      {children}
    </div>
  );
}
