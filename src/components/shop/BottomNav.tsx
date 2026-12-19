"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, UtensilsCrossed, ShoppingBag, ReceiptText, User } from "lucide-react";
import { cn, isActivePath } from "@/lib/utils";
import { useCart } from "@/hooks/useShop";

const ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/menu", label: "Menu", icon: UtensilsCrossed },
  { href: "/cart", label: "Cart", icon: ShoppingBag },
  { href: "/orders", label: "Orders", icon: ReceiptText },
  { href: "/account", label: "Account", icon: User },
];

/** App-style tab bar for phones and tablets. */
export function BottomNav() {
  const pathname = usePathname();
  const { count } = useCart();
  return (
    <nav
      aria-label="Shortcuts"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-charcoal/10 bg-cream/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {ITEMS.map(({ href, label, icon: Icon }) => {
          const active = isActivePath(pathname, href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex h-16 flex-col items-center justify-center gap-1 text-[0.68rem] font-semibold transition-colors",
                  active ? "text-charcoal" : "text-charcoal/50 hover:text-charcoal",
                )}
              >
                {active && <span className="absolute top-0 h-0.5 w-8 rounded-full bg-gold" aria-hidden="true" />}
                <span className="relative">
                  <Icon className="size-5" strokeWidth={active ? 2.2 : 1.8} aria-hidden="true" />
                  {href === "/cart" && count > 0 && (
                    <span
                      key={count}
                      className="animate-pop absolute -top-2 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose px-1 text-[0.6rem] font-bold text-white"
                    >
                      {count}
                      <span className="sr-only"> items in cart</span>
                    </span>
                  )}
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
