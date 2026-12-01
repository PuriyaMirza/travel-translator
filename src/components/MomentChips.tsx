"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * The sticky row of chips on a category page (SPEC.md §14): one per moment,
 * each jumping to its group. The chip for the group on screen is filled, so
 * the row also says where you are in a long page.
 *
 * "On screen" is the first group whose top band crosses the area just under
 * the header and this row. A tap marks its chip at once, before the scroll
 * arrives.
 */
export function MomentChips({
  label,
  groups,
  className,
}: {
  /** Accessible name of the nav. */
  label: string;
  groups: { moment: string; label: string }[];
  className?: string;
}) {
  const [active, setActive] = useState(groups[0]?.moment);

  useEffect(() => {
    const sections = groups
      .map((group) => document.getElementById(group.moment))
      .filter((el): el is HTMLElement => el !== null);
    if (sections.length === 0 || typeof IntersectionObserver === "undefined") return;

    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        const first = groups.find((group) => visible.has(group.moment));
        if (first) setActive(first.moment);
      },
      // A band from below the header and chips to 40% down the viewport.
      { rootMargin: "-150px 0px -60% 0px" },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [groups]);

  return (
    <nav aria-label={label} className={className}>
      {/* One row that scrolls sideways, so the chips never push the list down. */}
      <ul className="mx-auto flex max-w-3xl gap-2 overflow-x-auto px-4 py-2.5">
        {groups.map((group) => {
          const current = group.moment === active;
          return (
            <li key={group.moment} className="shrink-0">
              <a
                href={`#${group.moment}`}
                onClick={() => setActive(group.moment)}
                aria-current={current ? "location" : undefined}
                className={cn(
                  "text-small flex min-h-11 items-center rounded-full border border-ink px-4 font-medium whitespace-nowrap transition motion-reduce:transition-none",
                  current ? "bg-ink text-inverse" : "text-ink hover:bg-sand/60",
                )}
              >
                {group.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
