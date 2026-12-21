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
    <article data-diet={product.diet} className="group flex gap-3 border-b border-line py-5 last:border-b-0 sm:gap-6">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          {product.diet && <DietMark diet={product.diet} />}
          {product.badge && (
            <span className="rounded-md bg-coral px-2 py-0.5 text-[0.72rem] font-bold tracking-wide text-white uppercase">
              {product.badge}
            </span>
          )}
          {product.tag && (
            <span className="font-display text-[0.72rem] font-semibold tracking-[0.08em] text-muted uppercase">
              {product.tag}
            </span>
          )}
        </div>
        <h3 className="mt-1.5 font-display text-base leading-snug font-semibold text-white sm:text-xl">
          {product.name}
        </h3>
        <p className="mt-1 font-display text-lg font-bold tabular-nums text-white sm:text-xl">{price}</p>
        {product.description && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">{product.description}</p>
        )}
      </div>
      <div className="relative flex w-[5.5rem] shrink-0 flex-col items-center min-[400px]:w-[6.5rem] sm:w-36">
        {showImage && product.image ? (
          <>
            <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-line bg-surface">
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
            <AddButton product={product} className="relative z-10 -mt-5" />
          </>
        ) : (
          <AddButton product={product} className="mt-1" />
        )}
      </div>
    </article>
  );
}
