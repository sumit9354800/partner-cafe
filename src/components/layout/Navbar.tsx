"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import { NAV_ITEMS } from "@/data/navigation";
import { IMAGES } from "@/data/images";
import { cn, isActivePath } from "@/lib/utils";
import { MobileMenu } from "@/components/layout/MobileMenu";

/** Sticky site header. Becomes a solid, compact bar once the page is scrolled. */
export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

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
          <span className="hidden flex-col leading-none sm:flex">
            <span className="font-display text-xl text-cream">Partner&apos;s Cafe</span>
            <span className="mt-1 text-[0.62rem] font-semibold tracking-[0.3em] text-gold uppercase">Tilak Nagar</span>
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

        <div className="flex items-center gap-3">
          <Link
            href="/#order-online"
            className="hidden items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-charcoal transition-all duration-500 ease-premium hover:bg-gold-300 hover:shadow-[0_10px_30px_-10px_rgba(217,164,65,0.8)] sm:inline-flex"
          >
            <ShoppingBag className="size-4" aria-hidden="true" />
            Order Online
          </Link>
          <MobileMenu pathname={pathname} />
        </div>
      </nav>
    </header>
  );
}
