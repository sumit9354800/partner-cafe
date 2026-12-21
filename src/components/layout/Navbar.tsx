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

const HERO_PAGES = ["/", "/about", "/menu", "/gallery", "/contact", "/outlets"];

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
          ? "border-b border-line bg-night/92 py-3 backdrop-blur-md"
          : "border-b border-transparent bg-transparent py-5",
      )}
    >
      <nav aria-label="Main" className="container-x flex items-center justify-between gap-3 lg:gap-4">
        <Link
          href="/"
          className="flex min-w-0 shrink-0 items-center gap-2.5 sm:gap-3"
          aria-label="Partner's Cafe — home"
        >
          <Image
            src={IMAGES.logo.src}
            alt=""
            priority
            sizes="56px"
            className={cn(
              "rounded-xl ring-1 ring-line transition-all duration-500 ease-premium",
              scrolled ? "size-10 sm:size-11" : "size-12 sm:size-14",
            )}
          />
          <span className="flex flex-col leading-none whitespace-nowrap">
            <span className="font-display text-[1.05rem] text-white min-[380px]:text-lg sm:text-xl">
              Partner&apos;s Cafe
            </span>
            <span className="mt-1 text-[0.7rem] font-semibold tracking-[0.24em] text-coral uppercase">West Delhi</span>
          </span>
        </Link>

        <ul className="hidden items-center lg:flex xl:gap-1">
          {NAV_ITEMS.map((item) => {
            const active = isActivePath(pathname, item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group relative px-2.5 py-2 text-sm font-medium tracking-wide whitespace-nowrap transition-colors xl:px-4",
                    active ? "text-coral" : "text-white/90 hover:text-white",
                  )}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute inset-x-2.5 -bottom-0.5 h-px xl:inset-x-4 origin-left bg-coral transition-transform duration-500 ease-premium",
                      active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
                    )}
                  />
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <Link
            href={user ? "/account" : "/login"}
            aria-label={user ? `Your account, ${user.name}` : "Log in"}
            className="hidden size-11 items-center justify-center rounded-full border border-line text-white transition-colors hover:border-coral hover:text-coral lg:flex"
          >
            <UserRound className="size-5" aria-hidden="true" />
          </Link>
          <Link
            href="/cart"
            aria-label={`Cart, ${count} items`}
            className="relative flex size-11 items-center justify-center rounded-full border border-line text-white transition-colors hover:border-coral hover:text-coral"
          >
            <ShoppingBag className="size-5" aria-hidden="true" />
            {count > 0 && (
              <span
                key={count}
                className="animate-pop absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-coral px-1 text-[0.7rem] font-bold text-white"
              >
                {count}
              </span>
            )}
          </Link>
          <Link
            href="/menu"
            className="hidden items-center gap-2 rounded-full bg-coral px-5 py-2.5 text-sm font-semibold whitespace-nowrap text-white transition-all duration-500 ease-premium hover:bg-coral-600 sm:inline-flex"
          >
            Order Now
          </Link>
          <MobileMenu pathname={pathname} />
        </div>
      </nav>
    </header>
  );
}
