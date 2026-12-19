"use client";

import { STORE } from "@/config/store";
import { rupees } from "@/lib/pricing";
import { lineKey, useCart } from "@/hooks/useShop";
import { DietMark } from "@/components/shared/DietMark";
import { QtyStepper } from "@/components/shop/QtyStepper";

/** Editable list of what's in the cart. */
export function CartLines({ compact = false }: { compact?: boolean }) {
  const { items, setQty } = useCart();
  return (
    <ul className="divide-y divide-charcoal/8">
      {items.map((item) => {
        const key = lineKey(item.productId, item.variantId);
        return (
          <li key={key} className="flex items-start gap-3 py-4">
            {item.diet && <DietMark diet={item.diet} className="mt-1" />}
            <div className="min-w-0 flex-1">
              <p className={compact ? "text-sm font-semibold" : "font-semibold"}>{item.name}</p>
              {item.variantLabel !== "Regular" && <p className="text-xs text-charcoal/55">{item.variantLabel}</p>}
              <p className="mt-0.5 text-xs text-charcoal/45 tabular-nums">{rupees(item.unitPrice)} each</p>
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
