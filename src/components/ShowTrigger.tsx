"use client";

import { useState } from "react";
import { Maximize2 } from "lucide-react";
import type { Phrase } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ShowPhraseOverlay } from "./ShowPhraseOverlay";

/**
 * Whether a phrase can be shown to a local: only when its text is in the
 * language of the place. An es→en translation result is English, and there
 * is nobody to show that to.
 */
export function canShow(phrase: Phrase): boolean {
  return (phrase.targetLanguage ?? "es") === "es";
}

/**
 * Opens a phrase full screen (SPEC.md §14).
 *
 * Two variants wrap the phrase itself, so the Spanish is the control:
 * - `"text"` marks it with a small expand glyph beside it (the essentials list).
 * - `"plain"` has no glyph of its own; the phrase card puts a `"glyph"`
 *   trigger in its footer instead (Dec 2026 Figma pass).
 *
 * Two are standalone buttons:
 * - `"icon"`: a round outlined button for action rows.
 * - `"glyph"`: the bare expand glyph in a 44px tap area. Callers that need
 *   it to take no more room than the glyph pass negative margins.
 *
 * The wrapping variants render their children untouched when the phrase
 * can't be shown; the standalone ones render nothing.
 */
export function ShowTrigger({
  phrase,
  variant = "text",
  className,
  children,
}: {
  phrase: Phrase;
  variant?: "text" | "plain" | "icon" | "glyph";
  className?: string;
  children?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const wraps = variant === "text" || variant === "plain";

  if (!canShow(phrase)) return wraps ? <div className={className}>{children}</div> : null;

  const label = `Show "${phrase.natural}" full screen`;

  return (
    <>
      {variant === "plain" ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={label}
          className={cn(
            "-mx-2 -my-1 block w-[calc(100%+1rem)] rounded-xl px-2 py-1 text-left transition",
            "hover:bg-sand/60 active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100",
            className,
          )}
        >
          {children}
        </button>
      ) : variant === "glyph" ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={label}
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-full text-ink transition hover:bg-sand/60",
            "active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100",
            className,
          )}
        >
          <Maximize2 aria-hidden className="size-3.5" />
        </button>
      ) : variant === "text" ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={label}
          className={cn(
            "group -mx-2 flex w-[calc(100%+1rem)] items-start gap-2 rounded-xl px-2 py-1 text-left transition",
            "hover:bg-sand/60 active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100",
            className,
          )}
        >
          <span className="min-w-0 flex-1">{children}</span>
          <Maximize2 aria-hidden className="mt-1.5 size-3.5 shrink-0 text-muted" />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={label}
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-full border border-ink text-ink transition hover:bg-sand/60",
            "active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100",
            className,
          )}
        >
          <Maximize2 className="size-[18px]" />
        </button>
      )}
      {open && <ShowPhraseOverlay phrase={phrase} onClose={() => setOpen(false)} />}
    </>
  );
}
