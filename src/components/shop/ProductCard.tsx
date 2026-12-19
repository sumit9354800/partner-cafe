import Image from "next/image";
import type { Product } from "@/types/shop";
import { rupees } from "@/lib/pricing";
import { DietMark } from "@/components/shared/DietMark";
import { AddButton } from "@/components/shop/AddButton";
import { BrandArcs } from "@/components/shared/Icons";
import { IMAGES } from "@/data/images";

/** Compact card for horizontal product rails on the home page. */
export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="group flex h-full w-48 shrink-0 snap-start flex-col overflow-hidden rounded-[1.5rem] border border-charcoal/8 bg-white sm:w-56">
      <div className="relative aspect-[4/3] overflow-hidden bg-charcoal">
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
            <BrandArcs className="absolute -top-6 -right-6 size-40 text-gold/30" />
            <Image
              src={IMAGES.logo.src}
              alt=""
              sizes="72px"
              className="absolute top-1/2 left-1/2 size-16 -translate-x-1/2 -translate-y-1/2 rounded-xl opacity-90"
            />
          </>
        )}
        {product.diet && (
          <span className="absolute top-3 left-3 rounded-md bg-white p-1">
            <DietMark diet={product.diet} />
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 text-[0.95rem] leading-snug font-bold">{product.name}</h3>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <p className="text-sm font-semibold tabular-nums">
            {product.variants.length > 1 && <span className="block text-[0.65rem] text-charcoal/45">from</span>}
            {rupees(product.fromPrice)}
          </p>
          <AddButton product={product} />
        </div>
      </div>
    </article>
  );
}
