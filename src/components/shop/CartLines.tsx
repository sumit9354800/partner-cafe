"use client";

import { useMemo } from "react";
import Image from "next/image";
import { STORE } from "@/config/store";
import { rupees } from "@/lib/pricing";
import { MASCOT } from "@/data/images";
import { cn } from "@/lib/utils";
import { lineKey, useAvailability, useCart, useCatalog } from "@/hooks/useShop";
import { DietMark } from "@/components/shared/DietMark";
import { QtyStepper } from "@/components/shop/QtyStepper";

/** Editable list of what's in the cart, with each dish's photo from the menu. */
export function CartLines({ compact = false }: { compact?: boolean }) {
  const { items, setQty } = useCart();
  const isAvailable = useAvailability();
  const { products } = useCatalog();
  const photoOf = useMemo(() => new Map(products.map((p) => [p.id, p.image])), [products]);

  return (
    <ul className="divide-y divide-line">
      {items.map((item) => {
        const key = lineKey(item.productId, item.variantId);
        const photo = photoOf.get(item.productId);
        return (
          <li key={key} className="flex items-start gap-3 py-4">
            <span
              className={cn(
                "relative shrink-0 overflow-hidden rounded-xl bg-elevated ring-1 ring-line",
                compact ? "size-12" : "size-16",
              )}
            >
              {photo ? (
                <Image
                  src={photo.src}
                  alt=""
                  fill
                  sizes={compact ? "48px" : "64px"}
                  className="object-cover"
                  style={photo.position ? { objectPosition: photo.position } : undefined}
                />
              ) : (
                // No photo for this dish yet: the mascot keeps the row tidy
                <Image src={MASCOT} alt="" fill sizes="64px" className="object-contain p-2 opacity-60" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p className={cn("flex items-start gap-2", compact ? "text-sm font-semibold" : "font-semibold")}>
                {item.diet && <DietMark diet={item.diet} className="mt-1 shrink-0" />}
                <span className="min-w-0">{item.name}</span>
              </p>
              {item.variantLabel !== "Regular" && <p className="text-xs text-muted">{item.variantLabel}</p>}
              {!isAvailable(item.productId) && (
                <p className="mt-1 inline-block rounded-md bg-coral/15 px-2 py-0.5 text-[0.7rem] font-bold text-coral-300">
                  Sold out · please remove
                </p>
              )}
              <p className="mt-0.5 text-xs text-muted tabular-nums">{rupees(item.unitPrice)} each</p>
            </div>
            <div className="flex flex-col items-end gap-1.5">
              <QtyStepper
                size="sm"
                qty={item.qty}
                label={item.name}
                max={STORE.maxQtyPerLine}
                onDecrement={() => setQty(key, item.qty - 1)}
                onIncrement={() => setQty(key, item.qty + 1)}
              />
              <span className="text-sm font-semibold tabular-nums">{rupees(item.lineTotal)}</span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
