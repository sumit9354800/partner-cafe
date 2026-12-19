import Link from "next/link";
import type { ReactNode } from "react";
import { productsInCategory } from "@/lib/catalog";
import { ProductCard } from "@/components/shop/ProductCard";

/** Horizontal row of orderable products from one category. */
export function ProductRail({
  categoryId,
  title,
  limit = 10,
  filter,
}: {
  categoryId: string;
  title: ReactNode;
  limit?: number;
  filter?: (name: string) => boolean;
}) {
  const products = productsInCategory(categoryId)
    .filter((p) => p.orderable && (!filter || filter(p.name)))
    .slice(0, limit);
  return (
    <section aria-label={typeof title === "string" ? title : undefined} className="bg-cream pt-16">
      <div className="container-x">
        <div className="flex items-end justify-between gap-6">
          <h2 className="display text-3xl sm:text-4xl">{title}</h2>
          <Link
            href={`/menu#cat-${categoryId}`}
            className="shrink-0 text-sm font-semibold text-charcoal/60 hover:text-charcoal"
          >
            See all →
          </Link>
        </div>
        <div className="no-scrollbar -mx-5 mt-6 flex snap-x gap-4 overflow-x-auto px-5 pb-4 sm:mx-0 sm:px-0">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </section>
  );
}
