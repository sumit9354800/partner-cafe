"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Loader2, Search, X, SearchX } from "lucide-react";
import { useCatalog, useStore } from "@/hooks/useShop";
import { shopStore } from "@/services/stores";
import { MASCOT } from "@/data/images";
import { cn } from "@/lib/utils";
import type { Diet } from "@/types";
import { DietMark } from "@/components/shared/DietMark";
import { ProductRow } from "@/components/shop/ProductRow";
import { CartPanel } from "@/components/shop/CartPanel";
import { FulfilmentSwitch } from "@/components/shop/FulfilmentSwitch";
import { DemoNotice } from "@/components/shop/DemoNotice";

type DietFilter = "all" | Diet;

/** Header + toolbar heights, so the sticky rail and anchors line up. */
const STICKY_OFFSET = 140;

/** The ordering menu. Waits for the live menu from the database (normally already in the page). */
export function ShopMenu() {
  const shop = useStore(shopStore);
  if (shop.data.catalog.categories.length === 0) {
    return (
      <div className="container-x flex flex-col items-center py-24 text-center" role="status">
        {shop.loaded ? (
          <>
            <p className="font-display text-2xl">
              {shop.error ? "The menu couldn't load" : "The menu is being updated"}
            </p>
            <p className="mt-2 max-w-sm text-sm text-muted">
              {shop.error
                ? "Please check your connection and try again in a moment."
                : "No dishes are on the menu right now. Please check back soon."}
            </p>
            <button
              type="button"
              onClick={() => void shopStore.refresh()}
              className="mt-6 rounded-xl bg-coral px-6 py-3 font-bold text-white hover:bg-coral-600"
            >
              Try again
            </button>
          </>
        ) : (
          <>
            <Loader2 className="size-7 animate-spin text-coral" aria-hidden="true" />
            <span className="sr-only">Loading the menu…</span>
          </>
        )}
      </div>
    );
  }
  return <ShopMenuList />;
}

function ShopMenuList() {
  const [query, setQuery] = useState("");
  const [diet, setDiet] = useState<DietFilter>("all");
  const { categories, products: allProducts } = useCatalog();
  const [active, setActive] = useState(categories[0]?.id ?? "");

  const sections = useMemo(() => {
    const q = query.trim().toLowerCase();
    return categories
      .map((cat) => {
        const products = allProducts
          .filter((p) => p.categoryId === cat.id)
          .filter((p) => {
            if (diet === "veg" && p.diet !== "veg") return false;
            if (diet === "non-veg" && p.diet !== "non-veg") return false;
            if (!q) return true;
            return [p.name, p.tag, ...p.options.flatMap((o) => o.values)]
              .filter(Boolean)
              .some((t) => t!.toLowerCase().includes(q));
          });
        return { cat, products };
      })
      .filter((s) => s.products.length > 0);
  }, [query, diet, categories, allProducts]);

  const resultCount = sections.reduce((n, s) => n + s.products.length, 0);

  // Scroll-spy
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = STICKY_OFFSET + 80;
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

  const jump = (id: string) => {
    const el = document.getElementById(`cat-${id}`);
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: el.getBoundingClientRect().top + window.scrollY - STICKY_OFFSET - 8,
      behavior: reduce ? "auto" : "smooth",
    });
  };

  const dietButtons: Array<{ value: Exclude<DietFilter, "all">; label: string }> = [
    { value: "veg", label: "Veg" },
    { value: "non-veg", label: "Non-veg" },
  ];

  return (
    <div className="pb-16">
      {/* Toolbar */}
      <div className="sticky top-[68px] z-20 border-b border-line bg-night">
        <div className="container-x flex items-center gap-2 py-3">
          <label className="relative flex min-w-0 flex-1 items-center">
            <span className="sr-only">Search the menu</span>
            <Search className="pointer-events-none absolute left-3.5 size-4 text-muted" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search the menu…"
              className="h-11 w-full rounded-xl border border-line bg-surface pr-9 pl-10 text-base text-white outline-none placeholder:text-muted focus:border-coral [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2 flex size-7 items-center justify-center rounded-full text-muted hover:bg-elevated"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            )}
          </label>
          <div role="group" aria-label="Filter by diet" className="flex shrink-0 gap-1.5">
            {dietButtons.map((b) => {
              const on = diet === b.value;
              return (
                <button
                  key={b.value}
                  type="button"
                  aria-pressed={on}
                  aria-label={`${b.label} only`}
                  onClick={() => setDiet(on ? "all" : b.value)}
                  className={cn(
                    "inline-flex h-11 items-center gap-1.5 rounded-xl border px-2.5 text-sm font-semibold transition-colors sm:gap-2 sm:px-3",
                    on ? "border-coral bg-coral/10 text-white" : "border-line bg-surface text-muted hover:text-white",
                  )}
                >
                  <DietMark diet={b.value} />
                  {/* McDonald's-style switch */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "relative h-4 w-7 rounded-full transition-colors",
                      on ? (b.value === "veg" ? "bg-veg" : "bg-nonveg") : "bg-line",
                    )}
                  >
                    <span
                      className={cn(
                        "absolute top-0.5 size-3 rounded-full bg-white transition-all",
                        on ? "left-3.5" : "left-0.5",
                      )}
                    />
                  </span>
                  <span className="hidden sm:inline">{b.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="container-x grid grid-cols-[4rem_minmax(0,1fr)] gap-3 pt-5 min-[400px]:grid-cols-[4.75rem_minmax(0,1fr)] min-[400px]:gap-4 sm:grid-cols-[6rem_minmax(0,1fr)] sm:gap-6 lg:grid-cols-[11rem_minmax(0,1fr)_19rem] lg:gap-6 lg:pt-8 xl:grid-cols-[15rem_minmax(0,1fr)_22rem] xl:gap-10">
        {/* Category rail */}
        <nav aria-label="Menu categories" className="border-r-2 border-line pr-1">
          <ul
            className="no-scrollbar sticky max-h-[calc(100svh-13rem)] space-y-1 overflow-y-auto lg:max-h-none"
            style={{ top: STICKY_OFFSET + 12 }}
          >
            {sections.map(({ cat, products }) => {
              const on = active === cat.id;
              return (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => jump(cat.id)}
                    aria-current={on ? "true" : undefined}
                    className={cn(
                      "relative flex w-full flex-col items-center gap-1.5 rounded-2xl px-1 py-2.5 text-center transition-colors lg:flex-row lg:gap-3 lg:px-3 lg:text-left",
                      on ? "bg-surface text-white" : "text-muted hover:bg-surface/60 hover:text-white",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute top-3 bottom-3 left-0 w-1 rounded-full transition-colors",
                        on ? "bg-coral" : "bg-transparent",
                      )}
                    />
                    <span
                      className={cn(
                        "relative size-14 shrink-0 overflow-hidden rounded-full border-2 bg-elevated lg:size-12",
                        on ? "border-coral" : "border-line",
                      )}
                    >
                      <Image
                        src={cat.image?.src ?? MASCOT}
                        alt=""
                        fill
                        sizes="56px"
                        className={cat.image ? "object-cover" : "object-contain p-2"}
                        style={{ objectPosition: cat.image?.position }}
                      />
                    </span>
                    <span className="text-[0.72rem] leading-tight font-semibold lg:flex-1 lg:text-sm">
                      {cat.shortTitle}
                      <span className="block font-normal text-muted lg:inline lg:pl-1">({products.length})</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Products */}
        <div className="min-w-0">
          <p aria-live="polite" className="sr-only">
            {query ? `${resultCount} dishes found` : ""}
          </p>

          {sections.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-center">
              <SearchX className="size-10 text-muted" aria-hidden="true" />
              <p className="mt-4 font-display text-xl font-bold">No dishes found</p>
              <p className="mt-1 text-sm text-muted">
                Try &ldquo;momos&rdquo;, &ldquo;paneer&rdquo; or &ldquo;shake&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setDiet("all");
                }}
                className="mt-6 rounded-xl border border-line px-6 py-2.5 text-sm font-semibold hover:border-coral"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="space-y-10">
              {sections.map(({ cat, products }) => (
                <section
                  key={cat.id}
                  id={`cat-${cat.id}`}
                  aria-labelledby={`h-${cat.id}`}
                  style={{ scrollMarginTop: STICKY_OFFSET + 8 }}
                >
                  <h2 id={`h-${cat.id}`} className="font-display text-xl font-extrabold sm:text-2xl">
                    {cat.title} <span className="font-semibold text-muted">({products.length})</span>
                  </h2>
                  {cat.blurb && <p className="mt-1 text-sm text-muted">{cat.blurb}</p>}
                  <div className="mt-2">
                    {products.map((p) => (
                      <ProductRow key={p.id} product={p} showImage />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>

        {/* Order type + cart (desktop) */}
        <div className="hidden lg:block">
          <div className="sticky space-y-5" style={{ top: STICKY_OFFSET + 12 }}>
            <div className="rounded-2xl border border-line bg-surface p-5">
              <FulfilmentSwitch />
            </div>
            <CartPanel />
            <DemoNotice />
          </div>
        </div>
      </div>
    </div>
  );
}
