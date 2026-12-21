"use client";

import { STORE } from "@/config/store";
import { rupees } from "@/lib/pricing";
import { lineKey, useAvailability, useCart } from "@/hooks/useShop";
import { DietMark } from "@/components/shared/DietMark";
import { QtyStepper } from "@/components/shop/QtyStepper";

/** Editable list of what's in the cart. */
export function CartLines({ compact = false }: { compact?: boolean }) {
  const { items, setQty } = useCart();
  const isAvailable = useAvailability();
  return (
    <ul className="divide-y divide-line">
      {items.map((item) => {
        const key = lineKey(item.productId, item.variantId);
        return (
          <li key={key} className="flex items-start gap-3 py-4">
            {item.diet && <DietMark diet={item.diet} className="mt-1" />}
            <div className="min-w-0 flex-1">
              <p className={compact ? "text-sm font-semibold" : "font-semibold"}>{item.name}</p>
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
