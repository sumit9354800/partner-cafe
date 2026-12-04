"use client";

import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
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
 * Sticky menu toolbar: category scroll-spy, live dish search and a veg / non-veg filter.
 * It only toggles attributes and styles on the server-rendered menu.
 */
export function MenuCategoryNav({ categories, rootId }: { categories: Category[]; rootId: string }) {
  const [active, setActive] = useState(categories[0]?.id);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [matches, setMatches] = useState<number | null>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // Scroll-spy
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.35;
      let current = categories[0]?.id;
      for (const { id } of categories) {
        const el = document.getElementById(id);
        if (el && el.offsetParent !== null && el.getBoundingClientRect().top <= line) current = id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [categories]);

  // Keep the active pill centred in the bar (scrolls the bar only, never the page)
  useEffect(() => {
    const list = listRef.current;
    const scroller = list?.parentElement;
    const pill = list?.querySelector<HTMLElement>(`[data-cat="${active}"]`);
    if (!scroller || !pill) return;
    const left = pill.offsetLeft - scroller.clientWidth / 2 + pill.clientWidth / 2;
    scroller.scrollTo({ left, behavior: "smooth" });
  }, [active]);

  // Diet filter
  useEffect(() => {
    const root = document.getElementById(rootId);
    if (root) root.dataset.filter = filter;
  }, [filter, rootId]);

  // Text search: hide non-matching dishes, then any group or section left empty
  const search = (value: string) => {
    setQuery(value);
    const root = document.getElementById(rootId);
    if (!root) return;
    const q = value.trim().toLowerCase();
    let count = 0;
    root.querySelectorAll<HTMLElement>("[data-name]").forEach((el) => {
      const hit = !q || (el.dataset.name ?? "").toLowerCase().includes(q);
      el.style.display = hit ? "" : "none";
      if (hit && el.tagName !== "TR") count++;
    });
    const toggle = (selector: string) =>
      root.querySelectorAll<HTMLElement>(selector).forEach((el) => {
        const any = Array.from(el.querySelectorAll<HTMLElement>("[data-name]")).some((n) => n.style.display !== "none");
        el.style.display = !q || any ? "" : "none";
      });
    toggle("[data-menu-group]");
    toggle("[data-menu-section]");
    setMatches(q ? count : null);
  };

  return (
    <div className="sticky top-[68px] z-30 border-b border-charcoal/10 bg-cream/95 backdrop-blur-md">
      <div className="container-x flex flex-col gap-3 py-3 lg:flex-row lg:items-center lg:justify-between">
        <nav
          aria-label="Menu categories"
          className="relative -mx-5 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:px-0"
        >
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

        <div className="flex flex-wrap items-center gap-2">
          <label className="relative flex flex-1 items-center sm:flex-none">
            <span className="sr-only">Search the menu</span>
            <Search className="pointer-events-none absolute left-3.5 size-4 text-charcoal/45" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => search(e.target.value)}
              placeholder="Search dishes…"
              className="w-full rounded-full border border-charcoal/15 bg-white/80 py-2 pr-9 pl-10 text-sm transition-all outline-none focus:border-gold focus:ring-4 focus:ring-gold/20 sm:w-52 sm:focus:w-64 [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => search("")}
                aria-label="Clear search"
                className="absolute right-2 flex size-6 items-center justify-center rounded-full text-charcoal/50 hover:bg-charcoal/5 hover:text-charcoal"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            )}
          </label>

          <div
            role="group"
            aria-label="Filter by diet"
            className="flex shrink-0 gap-1 rounded-full border border-charcoal/15 p-1"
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

      <p aria-live="polite" className="sr-only">
        {matches !== null && `${matches} matching dishes`}
      </p>
      {matches === 0 && (
        <p className="container-x pb-3 text-sm text-charcoal/65">
          No dishes match &ldquo;{query}&rdquo;. Try &ldquo;momo&rdquo;, &ldquo;paneer&rdquo; or &ldquo;shake&rdquo;.
        </p>
      )}
    </div>
  );
}
