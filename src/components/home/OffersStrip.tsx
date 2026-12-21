"use client";

import { useMemo } from "react";
import Link from "next/link";
import { BadgePercent } from "lucide-react";
import { describeCoupon, isExpired } from "@/lib/coupons";
import { useStore } from "@/hooks/useShop";
import { couponsStore } from "@/services/stores";

/** Active coupon codes as tickets. Hidden when there are none. */
export function OffersStrip() {
  const coupons = useStore(couponsStore);
  const offers = useMemo(() => coupons.filter((c) => c.active && !isExpired(c)), [coupons]);
  if (offers.length === 0) return null;
  return (
    <section aria-labelledby="offers-title" className="bg-night pt-16">
      <div className="container-x">
        <h2 id="offers-title" className="display text-3xl sm:text-4xl">
          Offers for you
        </h2>
        <ul className="no-scrollbar -mx-2 mt-6 flex snap-x gap-4 overflow-x-auto px-2 pb-2">
          {offers.map((c) => (
            <li key={c.id} className="w-72 shrink-0 snap-start">
              <Link
                href="/menu"
                className="flex h-full items-center gap-4 rounded-2xl border border-dashed border-coral/60 bg-surface p-5 transition-colors hover:border-coral"
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-coral text-white">
                  <BadgePercent className="size-6" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block font-display font-bold">{describeCoupon(c)}</span>
                  <span className="mt-1 block text-sm text-muted">
                    Use code <b className="tracking-wider text-white">{c.code}</b>
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
