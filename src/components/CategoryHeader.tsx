import { categoryMeta } from "@/lib/categoryMeta";
import { categoryLabel } from "@/lib/labels";
import type { Category } from "@/lib/categories";
import { Eyebrow } from "./Eyebrow";

/**
 * The editorial header of a category page (SPEC.md §5): eyebrow, title, and a
 * light airy lead. The dense, scannable phrase list lives below it — the look
 * is editorial, the interaction is fast.
 *
 * Typographic only since the Dec 2026 Figma pass ("2. Situation — Food &
 * Drink"), which hides the banner the page used to open with.
 */
export function CategoryHeader({ category }: { category: Category }) {
  const { lead } = categoryMeta(category);

  return (
    <header className="mx-auto max-w-3xl px-4 pt-9">
      <Eyebrow>Situation</Eyebrow>
      <h1 className="text-display mt-2 font-display text-ink">{categoryLabel(category)}</h1>
      <p className="text-lead mt-4 text-muted">{lead}</p>
    </header>
  );
}
