"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useCatalog } from "@/hooks/useShop";
import { ProductCard } from "@/components/shop/ProductCard";

/** Horizontal row of orderable products from one category. */
export function ProductRail({
  categoryId,
  title,
  limit = 10,
  nameMatch,
}: {
  categoryId: string;
  title: ReactNode;
  limit?: number;
  /** Only show items whose name matches this (case-insensitive regex source). */
  nameMatch?: string;
}) {
  const { products: all } = useCatalog();
  const products = all
    .filter(
      (p) => p.categoryId === categoryId && p.orderable && (!nameMatch || new RegExp(nameMatch, "i").test(p.name)),
    )
    .slice(0, limit);
  return (
    <section aria-label={typeof title === "string" ? title : undefined} className="bg-night pt-16">
      <div className="container-x">
        <div className="flex items-end justify-between gap-6">
          <h2 className="display text-3xl sm:text-4xl">{title}</h2>
          <Link
            href={`/menu#cat-${categoryId}`}
            className="-my-2 inline-flex min-h-10 shrink-0 items-center text-sm font-semibold text-muted hover:text-white"
          >
            See all →
          </Link>
        </div>
        <div className="no-scrollbar -mx-2 mt-6 flex snap-x gap-4 overflow-x-auto px-5 pb-4 sm:mx-0 sm:px-0">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </section>
  );
}
