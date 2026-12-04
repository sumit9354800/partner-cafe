"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { DietMark } from "@/components/shared/DietMark";

type Category = { id: string; title: string };
type Filter = "all" | "veg" | "non-veg";

const FILTERS: Array<{ value: Filter; label: string }> = [
  { value: "all", label: "All" },
  { value: "veg", label: "Veg" },
  { value: "non-veg", label: "Non-veg" },
];

/**
 * Sticky category bar with scroll-spy highlighting and a veg / non-veg filter.
 * The filter only flips a data attribute on the menu root; the menu itself stays server-rendered.
 */
export function MenuCategoryNav({ categories, rootId }: { categories: Category[]; rootId: string }) {
  const [active, setActive] = useState(categories[0]?.id);
  const [filter, setFilter] = useState<Filter>("all");
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (window.scrollY < 200) setActive(categories[0]?.id);
        else if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    categories.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [categories]);

  // Keep the active pill in view on small screens
  useEffect(() => {
    const pill = listRef.current?.querySelector<HTMLElement>(`[data-cat="${active}"]`);
    pill?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [active]);

  useEffect(() => {
    const root = document.getElementById(rootId);
    if (root) root.dataset.filter = filter;
  }, [filter, rootId]);

  return (
    <div className="sticky top-[68px] z-30 border-b border-charcoal/10 bg-cream/95 backdrop-blur-md">
      <div className="container-x flex flex-col gap-3 py-3 md:flex-row md:items-center md:justify-between">
        <nav aria-label="Menu categories" className="-mx-5 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:px-0">
          <ul ref={listRef} className="flex w-max gap-2">
            {categories.map((c) => (
              <li key={c.id}>
                <a
                  href={`#${c.id}`}
                  data-cat={c.id}
                  aria-current={active === c.id ? "true" : undefined}
                  className={cn(
                    "block rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap transition-all duration-300",
                    active === c.id
                      ? "bg-charcoal text-cream"
                      : "text-charcoal/70 hover:bg-charcoal/5 hover:text-charcoal",
                  )}
                >
                  {c.title.split(",")[0]}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div
          role="group"
          aria-label="Filter by diet"
          className="flex shrink-0 gap-1 self-start rounded-full border border-charcoal/15 p-1 md:self-auto"
        >
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              aria-pressed={filter === f.value}
              onClick={() => setFilter(f.value)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                filter === f.value ? "bg-gold text-charcoal" : "text-charcoal/70 hover:text-charcoal",
              )}
            >
              {f.value !== "all" && <DietMark diet={f.value} />}
              {f.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
