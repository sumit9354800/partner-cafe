"use client";

import type { ReactNode } from "react";
import { Plus } from "lucide-react";
import { STORE } from "@/config/store";
import { needsCustomisation } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import { useAvailability, useCart } from "@/hooks/useShop";
import type { Product } from "@/types/shop";
import { QtyStepper } from "@/components/shop/QtyStepper";
import { useProductSheet } from "@/components/shop/ProductSheet";
import { useToast } from "@/components/shop/Toaster";

/** Keeps every button the same height: the note line is always there, just invisible when empty. */
function Frame({ children, note, className }: { children: ReactNode; note?: string; className?: string }) {
  return (
    <div className={cn("flex flex-col items-center", className)}>
      {children}
      <span
        className={cn("mt-1 text-[0.72rem] leading-4 font-semibold text-muted", !note && "invisible")}
        aria-hidden={!note}
      >
        {note ?? "–"}
      </span>
    </div>
  );
}

/**
 * ADD button that turns into a stepper. Products with options open the
 * customise sheet; "−" removes from the most recently added variant.
 */
export function AddButton({ product, className }: { product: Product; className?: string }) {
  const { lines, add, setQty, qtyOfProduct } = useCart();
  const isAvailable = useAvailability();
  const openSheet = useProductSheet();
  const toast = useToast();
  const qty = qtyOfProduct(product.id);
  const customisable = needsCustomisation(product);

  const pill = (label: string) => (
    <Frame className={className}>
      <span className="inline-flex h-10 min-w-[5.5rem] min-[400px]:min-w-[6rem] items-center justify-center rounded-xl border border-dashed border-line px-3 text-xs font-semibold text-muted">
        {label}
      </span>
    </Frame>
  );

  if (!product.orderable) return pill("At outlet");
  if (!isAvailable(product.id)) return pill("Sold out");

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

  const note = customisable ? "Customisable" : undefined;

  if (qty > 0) {
    return (
      <Frame note={note} className={className}>
        <QtyStepper
          qty={qty}
          label={product.name}
          onDecrement={removeOne}
          onIncrement={addOne}
          max={customisable ? undefined : STORE.maxQtyPerLine}
          className="min-w-[5.5rem] min-[400px]:min-w-[6rem] justify-between"
        />
      </Frame>
    );
  }

  return (
    <Frame note={note} className={className}>
      <button
        type="button"
        onClick={addOne}
        aria-label={`Add ${product.name}`}
        className="group inline-flex h-10 min-w-[5.5rem] min-[400px]:min-w-[6rem] items-center justify-center gap-1.5 rounded-xl bg-coral px-4 font-display text-[0.95rem] font-bold tracking-wide text-white transition-colors duration-200 hover:bg-coral-600 active:scale-95"
      >
        ADD
        <Plus className="size-4 transition-transform group-hover:rotate-90" aria-hidden="true" />
      </button>
    </Frame>
  );
}
