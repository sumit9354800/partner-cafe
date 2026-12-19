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

/** Floating "View cart" bar shown while browsing, on phones and tablets. */
export function CartBar() {
  const { count, itemTotal } = useCart();
  const pathname = usePathname();
  const visible = count > 0 && !HIDE_ON.some((p) => pathname.startsWith(p)) && !pathname.startsWith("/orders/");
  return (
    <Portal>
      <AnimatePresence>
        {visible && (
          <m.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed right-[4.6rem] bottom-[4.9rem] left-3 z-40 lg:hidden"
          >
            <Link
              href="/cart"
              className="flex items-center justify-between rounded-2xl bg-veg px-5 py-3.5 text-white shadow-[0_20px_40px_-15px_rgba(46,139,87,0.8)]"
            >
              <span className="flex items-center gap-3">
                <ShoppingBag className="size-5" aria-hidden="true" />
                <span className="leading-tight">
                  <span className="block text-sm font-bold">
                    {count} item{count > 1 ? "s" : ""} · {rupees(itemTotal)}
                  </span>
                  <span className="block text-[0.7rem] opacity-80">Extra charges may apply</span>
                </span>
              </span>
              <span className="flex items-center gap-1 text-sm font-bold">
                View cart <ChevronRight className="size-4" aria-hidden="true" />
              </span>
            </Link>
          </m.div>
        )}
      </AnimatePresence>
    </Portal>
  );
}
