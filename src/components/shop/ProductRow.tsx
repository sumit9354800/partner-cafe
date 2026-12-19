import Image from "next/image";
import type { Product } from "@/types/shop";
import { rupees } from "@/lib/pricing";
import { DietMark } from "@/components/shared/DietMark";
import { AddButton } from "@/components/shop/AddButton";

/** Menu list row: details on the left, optional photo and ADD button on the right. */
export function ProductRow({ product, showImage = false }: { product: Product; showImage?: boolean }) {
  const price = product.orderable
    ? product.variants.length > 1
      ? `from ${rupees(product.fromPrice)}`
      : rupees(product.fromPrice)
    : product.priceNote;
  return (
    <article
      data-diet={product.diet}
      className="group flex gap-4 border-b border-dashed border-charcoal/12 py-6 last:border-b-0 sm:gap-6"
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          {product.diet && <DietMark diet={product.diet} />}
          {product.tag && (
            <span className="text-[0.62rem] font-bold tracking-[0.18em] text-gold-700 uppercase">{product.tag}</span>
          )}
        </div>
        <h3 className="mt-1.5 text-[1.05rem] leading-snug font-bold text-charcoal">{product.name}</h3>
        <p className="mt-1 font-semibold tabular-nums text-charcoal/85">{price}</p>
        {product.description && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-charcoal/55">{product.description}</p>
        )}
      </div>
      <div className="relative flex w-32 shrink-0 flex-col items-center sm:w-36">
        {showImage && product.image ? (
          <>
            <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-cream-200">
              <Image
                src={product.image.src}
                alt=""
                fill
                sizes="144px"
                placeholder="blur"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                style={{ objectPosition: product.image.position }}
              />
            </div>
            <AddButton product={product} className="-mt-5" />
          </>
        ) : (
          <AddButton product={product} className="mt-1" />
        )}
      </div>
    </article>
  );
}
