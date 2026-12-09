import {
  BedDouble,
  BusFront,
  MessageCircle,
  ShoppingBag,
  Siren,
  Utensils,
  type LucideIcon,
} from "lucide-react";
import type { Category } from "./categories";

interface CategoryMeta {
  /** The category's tile icon on Home. */
  icon: LucideIcon;
  /** The light, airy intro paragraph — the editorial signature (SPEC.md §5). */
  lead: string;
}

export const CATEGORY_META: Record<Exclude<Category, "general">, CategoryMeta> = {
  greetings: {
    icon: MessageCircle,
    lead: "The first ten seconds decide how the rest of the conversation goes. Lead with one of these and almost everyone will slow down for you.",
  },
  dining: {
    icon: Utensils,
    lead: "Ordering is the part travellers rehearse and still fumble. These are the sentences that get you a table, a menu, and the bill — in that order.",
  },
  transit: {
    icon: BusFront,
    lead: "Buses, taxis, and the moment you realise you are on the wrong one. The word for bus changes from country to country; these sentences work regardless.",
  },
  shopping: {
    icon: ShoppingBag,
    lead: "Asking the price is the easy part. Knowing when it is fair to ask for a better one is what actually takes learning.",
  },
  lodging: {
    icon: BedDouble,
    lead: "Checking in, getting a towel, and explaining that the air conditioning has given up. Short, polite, and enough to fix most of what goes wrong in a room.",
  },
  emergency: {
    icon: Siren,
    lead: "The phrases you hope stay unused. Worth reading once now, while you are calm and unhurried, rather than searching for them later.",
  },
};

export function categoryMeta(category: Category) {
  return CATEGORY_META[category as Exclude<Category, "general">];
}
