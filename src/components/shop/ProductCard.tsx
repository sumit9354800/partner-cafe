import Image from "next/image";
import type { Product } from "@/types/shop";
import { rupees } from "@/lib/pricing";
import { MASCOT } from "@/data/images";
import { DietMark } from "@/components/shared/DietMark";
import { AddButton } from "@/components/shop/AddButton";
import { BrandArcs } from "@/components/shared/Icons";

/**
 * Compact card for horizontal product rails. Every card has the same
 * width and height: fixed image ratio, a two-line title slot and a fixed price row.
 */
export function ProductCard({ product }: { product: Product }) {
  const multi = product.variants.length > 1;
  return (
    <article className="group flex h-[19.5rem] w-48 shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-colors duration-300 hover:border-coral/70 sm:h-[21rem] sm:w-56">
      <div className="relative aspect-[4/3] shrink-0 overflow-hidden bg-elevated">
        {product.image ? (
          <Image
            src={product.image.src}
            alt=""
            fill
            sizes="224px"
            placeholder="blur"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            style={{ objectPosition: product.image.position }}
          />
        ) : (
          <>
            <BrandArcs className="absolute -top-6 -right-6 size-40 text-white/10" />
            <Image
              src={MASCOT}
              alt=""
              sizes="72px"
              className="absolute top-1/2 left-1/2 h-16 w-auto -translate-x-1/2 -translate-y-1/2 -rotate-6"
            />
          </>
        )}
        {product.diet && (
          <span className="absolute top-3 left-3 rounded-md bg-surface p-1">
            <DietMark diet={product.diet} />
          </span>
        )}
        {product.badge && (
          <span className="absolute top-3 right-3 rounded-md bg-coral px-2 py-0.5 text-[0.65rem] font-bold tracking-wide text-white uppercase">
            {product.badge}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 min-h-[2.6em] font-display text-[0.98rem] leading-[1.3] font-semibold">
          {product.name}
        </h3>
        <div className="mt-auto flex items-end justify-between gap-2">
          <p className="pb-5 font-display font-bold tabular-nums">
            <span className={multi ? "block text-[0.65rem] font-medium text-muted" : "invisible block text-[0.65rem]"}>
              from
            </span>
            <span className="text-lg">{rupees(product.fromPrice)}</span>
          </p>
          <AddButton product={product} />
        </div>
      </div>
    </article>
  );
}
