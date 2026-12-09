/**
 * Loading state for a phrase card or translation result (SPEC.md §6).
 * Geometry follows `PhraseCard` so the layout doesn't jump when the real card
 * replaces it: the same padding, the English line with its round button, the
 * rule, then the Spanish line with its round button.
 */
export function PhraseCardSkeleton() {
  return (
    <div
      role="status"
      aria-label="Translating"
      className="flex animate-pulse flex-col gap-6 rounded-card border border-hairline bg-card p-7 shadow-soft"
    >
      <div className="flex items-center gap-3.5">
        <div className="h-6 w-3/4 flex-1 rounded-full bg-sand" />
        <div className="size-11 shrink-0 rounded-full bg-sand" />
      </div>
      <div className="h-px bg-sand" />
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1 space-y-2">
          <div className="h-6 w-4/5 rounded-full bg-sand" />
          <div className="h-6 w-1/2 rounded-full bg-sand" />
        </div>
        <div className="size-11 shrink-0 rounded-full bg-sand" />
      </div>
    </div>
  );
}
