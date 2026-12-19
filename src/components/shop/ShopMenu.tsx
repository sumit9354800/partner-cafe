"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { Search, X, SearchX } from "lucide-react";
import { CATEGORIES, PRODUCTS } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import type { Diet } from "@/types";
import { DietMark } from "@/components/shared/DietMark";
import { ProductRow } from "@/components/shop/ProductRow";
import { CartPanel } from "@/components/shop/CartPanel";
import { FulfilmentSwitch } from "@/components/shop/FulfilmentSwitch";
import { DemoNotice } from "@/components/shop/DemoNotice";

type DietFilter = "all" | Diet;

/** Ordering menu: category rail, search, veg filter, product list and a live cart. */
export function ShopMenu() {
  const [query, setQuery] = useState("");
  const [diet, setDiet] = useState<DietFilter>("all");
  const [active, setActive] = useState(CATEGORIES[0].id);
  const chipsRef = useRef<HTMLDivElement>(null);

  const sections = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATEGORIES.map((cat) => {
      const products = PRODUCTS.filter((p) => p.categoryId === cat.id).filter((p) => {
        if (diet !== "all" && p.diet && p.diet !== diet) return false;
        if (diet === "non-veg" && !p.diet) return false;
        if (!q) return true;
        return [p.name, p.tag, ...p.options.flatMap((o) => o.values)]
          .filter(Boolean)
          .some((t) => t!.toLowerCase().includes(q));
      });
      return { cat, products };
    }).filter((s) => s.products.length > 0);
  }, [query, diet]);

  const resultCount = sections.reduce((n, s) => n + s.products.length, 0);

  // Scroll-spy
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.3;
      let current = sections[0]?.cat.id;
      for (const { cat } of sections) {
        const el = document.getElementById(`cat-${cat.id}`);
        if (el && el.getBoundingClientRect().top <= line) current = cat.id;
      }
      if (current) setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [sections]);

  // Keep the active chip visible in the mobile chip bar
  useEffect(() => {
    const bar = chipsRef.current;
    const chip = bar?.querySelector<HTMLElement>(`[data-cat="${active}"]`);
    if (bar && chip)
      bar.scrollTo({ left: chip.offsetLeft - bar.clientWidth / 2 + chip.clientWidth / 2, behavior: "smooth" });
  }, [active]);

  const jump = (id: string) => {
    const el = document.getElementById(`cat-${id}`);
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: el.getBoundingClientRect().top + window.scrollY - 140,
      behavior: reduce ? "auto" : "smooth",
    });
  };

  const dietButtons: Array<{ value: DietFilter; label: string }> = [
    { value: "all", label: "All" },
    { value: "veg", label: "Veg" },
    { value: "non-veg", label: "Non-veg" },
  ];

  return (
    <div className="container-x grid gap-8 py-8 lg:grid-cols-[13rem_minmax(0,1fr)_20rem] lg:gap-10 lg:py-14 xl:grid-cols-[15rem_minmax(0,1fr)_22rem]">
      {/* Category rail (desktop) */}
      <nav aria-label="Menu categories" className="hidden lg:block">
        <div className="sticky top-28">
          <p className="mb-4 text-xs font-semibold tracking-[0.25em] text-charcoal/45 uppercase">Categories</p>
          <ul className="space-y-1 border-l border-charcoal/10">
            {sections.map(({ cat, products }) => (
              <li key={cat.id}>
                <button
                  type="button"
                  onClick={() => jump(cat.id)}
                  aria-current={active === cat.id ? "true" : undefined}
                  className={cn(
                    "-ml-px flex w-full items-center justify-between border-l-2 py-2 pr-2 pl-4 text-left text-sm transition-colors",
                    active === cat.id
                      ? "border-gold font-bold text-charcoal"
                      : "border-transparent text-charcoal/60 hover:text-charcoal",
                  )}
                >
                  {cat.shortTitle}
                  <span className="text-xs text-charcoal/40">{products.length}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {/* Products */}
      <div className="min-w-0">
        {/* Toolbar */}
        <div className="sticky top-[68px] z-20 -mx-5 border-b border-charcoal/10 bg-cream/95 px-5 pt-3 pb-3 backdrop-blur-md sm:mx-0 sm:rounded-b-2xl sm:px-0">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="relative flex flex-1 items-center">
              <span className="sr-only">Search the menu</span>
              <Search className="pointer-events-none absolute left-4 size-4 text-charcoal/45" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search momos, pizza, shakes…"
                className="h-12 w-full rounded-2xl border border-charcoal/12 bg-white pr-10 pl-11 text-sm outline-none focus:border-gold focus:ring-4 focus:ring-gold/20 [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 flex size-7 items-center justify-center rounded-full text-charcoal/50 hover:bg-charcoal/5"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              )}
            </label>
            <div role="group" aria-label="Filter by diet" className="flex gap-1.5">
              {dietButtons.map((b) => (
                <button
                  key={b.value}
                  type="button"
                  aria-pressed={diet === b.value}
                  onClick={() => setDiet(b.value)}
                  className={cn(
                    "inline-flex h-10 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold transition-colors",
                    diet === b.value
                      ? "border-charcoal bg-charcoal text-cream"
                      : "border-charcoal/15 bg-white text-charcoal/70 hover:border-charcoal/40",
                  )}
                >
                  {b.value !== "all" && <DietMark diet={b.value} />}
                  {b.label}
                </button>
              ))}
            </div>
          </div>
          {/* Category chips (mobile/tablet) */}
          <div ref={chipsRef} className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 lg:hidden">
            {sections.map(({ cat }) => (
              <button
                key={cat.id}
                type="button"
                data-cat={cat.id}
                onClick={() => jump(cat.id)}
                className={cn(
                  "shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors",
                  active === cat.id ? "bg-gold text-charcoal" : "bg-charcoal/5 text-charcoal/70",
                )}
              >
                {cat.shortTitle}
              </button>
            ))}
          </div>
        </div>

        <p aria-live="polite" className="sr-only">
          {query ? `${resultCount} dishes found` : ""}
        </p>

        {sections.length === 0 ? (
          <div className="flex flex-col items-center py-20 text-center">
            <SearchX className="size-10 text-charcoal/30" aria-hidden="true" />
            <p className="mt-4 font-display text-2xl">No dishes found</p>
            <p className="mt-1 text-sm text-charcoal/55">
              Try &ldquo;momos&rdquo;, &ldquo;paneer&rdquo; or &ldquo;shake&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setDiet("all");
              }}
              className="mt-6 rounded-full bg-charcoal px-6 py-2.5 text-sm font-semibold text-cream"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="mt-6 space-y-12">
            {sections.map(({ cat, products }) => (
              <section key={cat.id} id={`cat-${cat.id}`} aria-labelledby={`h-${cat.id}`} className="scroll-mt-40">
                <div className="relative isolate flex min-h-36 items-end overflow-hidden rounded-[1.75rem] bg-charcoal p-6 text-cream sm:min-h-44">
                  {cat.image && (
                    <>
                      <Image
                        src={cat.image.src}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 50vw, 100vw"
                        placeholder="blur"
                        className="-z-10 object-cover"
                        style={{ objectPosition: cat.image.position }}
                      />
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 -z-10 bg-gradient-to-r from-charcoal/95 via-charcoal/60 to-charcoal/10"
                      />
                    </>
                  )}
                  <div>
                    <h2 id={`h-${cat.id}`} className="font-display text-3xl leading-tight sm:text-4xl">
                      {cat.title}
                    </h2>
                    <p className="mt-1 text-sm text-cream/70">
                      {products.length} item{products.length > 1 ? "s" : ""}
                      {cat.blurb ? ` · ${cat.blurb}` : ""}
                    </p>
                  </div>
                </div>
                <div className="mt-2">
                  {products.map((p) => (
                    <ProductRow key={p.id} product={p} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      {/* Order type + cart (desktop) */}
      <div className="hidden lg:block">
        <div className="sticky top-28 space-y-5">
          <div className="rounded-[1.75rem] border border-charcoal/10 bg-white p-5">
            <FulfilmentSwitch />
          </div>
          <CartPanel />
          <DemoNotice />
        </div>
      </div>
    </div>
  );
}
