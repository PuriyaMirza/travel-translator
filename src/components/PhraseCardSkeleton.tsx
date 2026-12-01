/**
 * Loading state for a list of cards (SPEC.md §6). Geometry follows
 * `PhraseCard` so the layout doesn't jump when the real card replaces it:
 * same padding, English line and round button, rule, Spanish line and round
 * button.
 */
export function PhraseCardSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="animate-pulse rounded-card border border-hairline bg-card px-7 pt-7 pb-6 shadow-soft"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="h-6 w-3/5 rounded-full bg-sand" />
        <div className="size-11 shrink-0 rounded-full bg-sand" />
      </div>
      <div className="my-6 h-px bg-sand" />
      <div className="flex items-start justify-between gap-4">
        <div className="h-6 w-4/5 rounded-full bg-sand" />
        <div className="size-11 shrink-0 rounded-full bg-sand" />
      </div>
    </div>
  );
}
