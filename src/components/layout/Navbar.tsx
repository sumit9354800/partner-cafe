"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag, UserRound } from "lucide-react";
import { useAuth, useCart } from "@/hooks/useShop";
import { NAV_ITEMS } from "@/data/navigation";
import { IMAGES } from "@/data/images";
import { cn, isActivePath } from "@/lib/utils";
import { MobileMenu } from "@/components/layout/MobileMenu";

const HERO_PAGES = ["/", "/about", "/menu", "/gallery", "/contact"];

/** Sticky site header. Becomes a solid, compact bar once the page is scrolled. */
export function Navbar() {
  const pathname = usePathname();
  const [scrolledState, setScrolled] = useState(false);
  const { count } = useCart();
  const { user } = useAuth();
  // Pages without a dark hero banner get a solid header from the start.
  const scrolled = scrolledState || !HERO_PAGES.includes(pathname);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-premium",
        scrolled
          ? "border-b border-cream/10 bg-charcoal/92 py-3 shadow-[0_10px_40px_-20px_rgba(0,0,0,0.6)] backdrop-blur-md"
          : "border-b border-transparent bg-transparent py-5",
      )}
    >
      <nav aria-label="Main" className="container-x flex items-center justify-between gap-6">
        <Link href="/" className="flex items-center gap-3" aria-label="Partner's Cafe — home">
          <Image
            src={IMAGES.logo.src}
            alt=""
            priority
            sizes="56px"
            className={cn(
              "rounded-xl ring-1 ring-cream/10 transition-all duration-500 ease-premium",
              scrolled ? "size-11" : "size-14",
            )}
          />
          <span className="flex flex-col leading-none">
            <span className="font-display text-xl text-cream">Partner&apos;s Cafe</span>
            <span className="mt-1 text-[0.62rem] font-semibold tracking-[0.3em] text-gold uppercase">West Delhi</span>
          </span>
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const active = isActivePath(pathname, item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group relative px-4 py-2 text-sm font-medium tracking-wide transition-colors",
                    active ? "text-gold" : "text-cream/80 hover:text-cream",
                  )}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute inset-x-4 -bottom-0.5 h-px origin-left bg-gold transition-transform duration-500 ease-premium",
                      active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
                    )}
                  />
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href={user ? "/account" : "/login"}
            aria-label={user ? `Your account, ${user.name}` : "Log in"}
            className="hidden size-11 items-center justify-center rounded-full border border-cream/20 text-cream transition-colors hover:border-gold hover:text-gold lg:flex"
          >
            <UserRound className="size-5" aria-hidden="true" />
          </Link>
          <Link
            href="/cart"
            aria-label={`Cart, ${count} items`}
            className="relative flex size-11 items-center justify-center rounded-full border border-cream/20 text-cream transition-colors hover:border-gold hover:text-gold"
          >
            <ShoppingBag className="size-5" aria-hidden="true" />
            {count > 0 && (
              <span
                key={count}
                className="animate-pop absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[0.65rem] font-bold text-charcoal"
              >
                {count}
              </span>
            )}
          </Link>
          <Link
            href="/menu"
            className="hidden items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-charcoal transition-all duration-500 ease-premium hover:bg-gold-300 hover:shadow-[0_10px_30px_-10px_rgba(217,164,65,0.8)] sm:inline-flex"
          >
            Order Now
          </Link>
          <MobileMenu pathname={pathname} />
        </div>
      </nav>
    </header>
  );
}
