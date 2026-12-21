"use client";

import Link from "next/link";
import { ShoppingBag, Trash2, ArrowRight } from "lucide-react";
import { computeTotals, rupees, shortfallForDelivery } from "@/lib/pricing";
import { useCart, useCatalog, useHydrated, usePrefs, useSettings } from "@/hooks/useShop";
import { AppPage } from "@/components/shop/AppPage";
import { CartLines } from "@/components/shop/CartLines";
import { BillDetails } from "@/components/shop/BillDetails";
import { EmptyState } from "@/components/shop/EmptyState";
import { FulfilmentSwitch } from "@/components/shop/FulfilmentSwitch";
import { ProductCard } from "@/components/shop/ProductCard";
import { DemoNotice } from "@/components/shop/DemoNotice";

export function CartView() {
  const hydrated = useHydrated();
  const { products } = useCatalog();
  // Quick add-ons: drinks that are in stock
  const addOns = products.filter((p) => p.categoryId === "beverages" && p.orderable && p.available).slice(0, 8);
  const { items, itemTotal, count, clear } = useCart();
  const { fulfilment } = usePrefs();
  const settings = useSettings();
  const totals = computeTotals(itemTotal, fulfilment, settings);
  const short = fulfilment === "delivery" ? shortfallForDelivery(itemTotal, settings) : 0;

  if (!hydrated) return <AppPage title="Your cart">{null}</AppPage>;

  if (items.length === 0) {
    return (
      <AppPage title="Your cart">
        <EmptyState
          icon={<ShoppingBag className="size-7" aria-hidden="true" />}
          title="Your cart is empty"
          text="Momos, pizza, shakes… your next favourite is one tap away."
          action={
            <Link
              href="/menu"
              className="inline-flex items-center gap-2 rounded-2xl bg-coral px-6 py-3.5 font-bold text-white hover:bg-coral-600"
            >
              Browse the menu <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          }
        />
      </AppPage>
    );
  }

  return (
    <AppPage
      title="Your cart"
      subtitle={`${count} item${count > 1 ? "s" : ""}`}
      back={{ href: "/menu", label: "Add more items" }}
      actions={
        <button
          type="button"
          onClick={clear}
          className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold text-muted hover:bg-coral/10 hover:text-coral"
        >
          <Trash2 className="size-4" aria-hidden="true" /> Clear cart
        </button>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="min-w-0 space-y-6">
          <section aria-label="Items" className="rounded-[1.75rem] border border-line bg-surface px-5 sm:px-7">
            <CartLines />
          </section>

          <section aria-labelledby="addons-title">
            <h2 id="addons-title" className="font-display text-2xl">
              Add a drink?
            </h2>
            <div className="no-scrollbar -mx-4 px-4 min-[380px]:-mx-5 min-[380px]:px-5 mt-4 flex snap-x gap-4 overflow-x-auto pb-2 sm:mx-0 sm:px-0">
              {addOns.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        </div>

        <div className="space-y-5 lg:sticky lg:top-28 lg:self-start">
          <section aria-label="Order type" className="rounded-[1.75rem] border border-line bg-surface p-5">
            <FulfilmentSwitch />
          </section>
          <section aria-labelledby="bill-title" className="rounded-[1.75rem] border border-line bg-surface p-6">
            <h2 id="bill-title" className="mb-4 font-display text-2xl">
              Bill details
            </h2>
            <BillDetails totals={totals} fulfilment={fulfilment} />
            {short > 0 && (
              <p className="mt-4 rounded-xl bg-coral/10 p-3 text-sm font-semibold text-coral">
                Add {rupees(short)} more to order for delivery.
              </p>
            )}
            <Link
              href="/checkout"
              aria-disabled={short > 0}
              className={`mt-6 flex h-13 items-center justify-between gap-3 rounded-xl bg-coral px-4 py-4 font-display text-base font-bold whitespace-nowrap text-white sm:px-6 transition-colors hover:bg-coral-600 ${short > 0 ? "pointer-events-none opacity-50" : ""}`}
            >
              <span>{rupees(totals.grandTotal)}</span>
              <span className="flex items-center gap-1.5">
                <span className="max-[400px]:hidden">Proceed to checkout</span>
                <span className="min-[401px]:hidden">Checkout</span>{" "}
                <ArrowRight className="size-4" aria-hidden="true" />
              </span>
            </Link>
          </section>
          <DemoNotice />
        </div>
      </div>
    </AppPage>
  );
}
