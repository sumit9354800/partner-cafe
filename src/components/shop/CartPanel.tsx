"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { computeTotals } from "@/lib/pricing";
import { useCart, useHydrated, usePrefs } from "@/hooks/useShop";
import { CartLines } from "@/components/shop/CartLines";
import { BillDetails } from "@/components/shop/BillDetails";

/** Sticky cart summary for the desktop menu page. */
export function CartPanel() {
  const hydrated = useHydrated();
  const { items, itemTotal, count } = useCart();
  const { fulfilment } = usePrefs();
  const totals = computeTotals(itemTotal, fulfilment);

  return (
    <aside aria-label="Your cart" className="rounded-[1.75rem] border border-charcoal/10 bg-white p-6">
      <h2 className="flex items-center justify-between font-display text-2xl">
        Your cart
        {count > 0 && <span className="font-sans text-xs font-semibold text-charcoal/50">{count} items</span>}
      </h2>
      {!hydrated || items.length === 0 ? (
        <div className="flex flex-col items-center py-10 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-cream-200 text-charcoal/40">
            <ShoppingBag className="size-6" aria-hidden="true" />
          </span>
          <p className="mt-4 text-sm font-semibold">Your cart is empty</p>
          <p className="mt-1 text-xs text-charcoal/50">Add something tasty from the menu.</p>
        </div>
      ) : (
        <>
          <div className="no-scrollbar max-h-[38vh] overflow-y-auto">
            <CartLines compact />
          </div>
          <div className="mt-2 border-t border-charcoal/10 pt-4">
            <BillDetails totals={totals} fulfilment={fulfilment} />
          </div>
          <Link
            href="/checkout"
            className="mt-5 flex h-12 items-center justify-center rounded-2xl bg-charcoal font-bold text-cream transition-colors hover:bg-gold hover:text-charcoal"
          >
            Checkout
          </Link>
        </>
      )}
    </aside>
  );
}
