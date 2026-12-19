"use client";

import { Plus } from "lucide-react";
import { STORE } from "@/config/store";
import { needsCustomisation } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import { useCart } from "@/hooks/useShop";
import type { Product } from "@/types/shop";
import { QtyStepper } from "@/components/shop/QtyStepper";
import { useProductSheet } from "@/components/shop/ProductSheet";
import { useToast } from "@/components/shop/Toaster";

/**
 * ADD button that turns into a stepper. Products with options open the
 * customise sheet; "−" removes from the most recently added variant.
 */
export function AddButton({ product, className }: { product: Product; className?: string }) {
  const { lines, add, setQty, qtyOfProduct } = useCart();
  const openSheet = useProductSheet();
  const toast = useToast();
  const qty = qtyOfProduct(product.id);
  const customisable = needsCustomisation(product);

  if (!product.orderable) {
    return (
      <span
        className={cn(
          "inline-flex h-10 items-center rounded-xl border border-dashed border-charcoal/20 px-3 text-xs font-semibold text-charcoal/50",
          className,
        )}
      >
        At outlet
      </span>
    );
  }

  const addOne = () => {
    if (customisable) return openSheet(product);
    add(product.id, product.variants[0].id);
    if (qty === 0) toast(`${product.name} added`);
  };

  const removeOne = () => {
    const productLines = lines.filter((l) => l.productId === product.id);
    const last = productLines[productLines.length - 1];
    if (last) setQty(last.key, last.qty - 1);
  };

  if (qty > 0) {
    return (
      <div className={cn("flex flex-col items-center", className)}>
        <QtyStepper
          qty={qty}
          label={product.name}
          onDecrement={removeOne}
          onIncrement={addOne}
          max={customisable ? undefined : STORE.maxQtyPerLine}
        />
        {customisable && <span className="mt-1 text-[0.6rem] font-semibold text-charcoal/45">Customisable</span>}
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col items-center", className)}>
      <button
        type="button"
        onClick={addOne}
        aria-label={`Add ${product.name}`}
        className="group inline-flex h-10 min-w-[6.5rem] items-center justify-center gap-1.5 rounded-xl border border-charcoal/15 bg-white px-4 text-sm font-extrabold tracking-wide text-veg shadow-[0_8px_20px_-12px_rgba(33,30,29,0.5)] transition-all duration-300 hover:border-veg hover:bg-veg hover:text-white active:scale-95"
      >
        ADD
        <Plus className="size-4 transition-transform group-hover:rotate-90" aria-hidden="true" />
      </button>
      {customisable && <span className="mt-1 text-[0.6rem] font-semibold text-charcoal/45">Customisable</span>}
    </div>
  );
}
