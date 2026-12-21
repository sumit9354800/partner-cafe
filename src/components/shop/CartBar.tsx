"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence } from "framer-motion";
import * as m from "framer-motion/m";
import { ShoppingBag, ChevronRight } from "lucide-react";
import { rupees } from "@/lib/pricing";
import { useCart } from "@/hooks/useShop";
import { Portal } from "@/components/shop/Portal";

const HIDE_ON = ["/cart", "/checkout", "/login", "/register"];

/** Whether the floating cart bar is showing (phones and tablets only). */
export function useCartBarVisible() {
  const { count } = useCart();
  const pathname = usePathname();
  return count > 0 && !HIDE_ON.some((p) => pathname.startsWith(p)) && !pathname.startsWith("/orders/");
}

/** Keeps the end of the page clear of the floating cart bar. */
export function CartBarSpacer() {
  const visible = useCartBarVisible();
  const { count } = useCart();
  // Checkout has its own sticky "Place order" bar in the same spot
  const checkoutBar = usePathname() === "/checkout" && count > 0;
  return visible || checkoutBar ? <div className="h-20 lg:hidden" aria-hidden="true" /> : null;
}

/** Floating "View cart" bar shown while browsing, on phones and tablets. */
export function CartBar() {
  const { count, itemTotal } = useCart();
  const visible = useCartBarVisible();
  return (
    <Portal>
      <AnimatePresence>
        {visible && (
          <m.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed inset-x-3 bottom-[calc(4.6rem+env(safe-area-inset-bottom))] z-40 mx-auto max-w-xl sm:inset-x-6 lg:hidden"
          >
            <Link
              href="/cart"
              className="flex h-[3.75rem] items-center justify-between gap-3 rounded-xl bg-coral px-4 font-display text-white sm:px-5"
            >
              <span className="flex min-w-0 items-center gap-3">
                <ShoppingBag className="size-5" aria-hidden="true" />
                <span className="min-w-0 leading-tight">
                  <span className="block truncate text-sm font-bold">
                    {count} item{count > 1 ? "s" : ""} · {rupees(itemTotal)}
                  </span>
                  <span className="block truncate text-xs opacity-85">Extra charges may apply</span>
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-1 text-sm font-bold whitespace-nowrap">
                View cart <ChevronRight className="size-4" aria-hidden="true" />
              </span>
            </Link>
          </m.div>
        )}
      </AnimatePresence>
    </Portal>
  );
}
