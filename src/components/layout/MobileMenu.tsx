"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { AnimatePresence } from "framer-motion";
import * as m from "framer-motion/m";
import { Phone } from "lucide-react";
import { NAV_ITEMS } from "@/data/navigation";
import { LINKS, CONTACT, LOCATIONS } from "@/lib/constants";
import { cn, isActivePath } from "@/lib/utils";
import { InstagramIcon, BrandArcs } from "@/components/shared/Icons";

const subscribe = () => () => {};

/**
 * Full-screen animated mobile navigation with a morphing hamburger.
 * The panel is portalled to <body>: the header uses backdrop-blur once scrolled,
 * which would otherwise trap a `position: fixed` child inside the header's box.
 */
export function MobileMenu({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  // Close on route change
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    // Close if the window grows to desktop width while the menu is open
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onResize = () => desktop.matches && setOpen(false);
    document.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onResize);
    // Lock page scroll without the layout jumping when the scrollbar disappears
    const { overflow, paddingRight } = document.body.style;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;
    // Move focus into the menu
    const t = window.setTimeout(() => panelRef.current?.querySelector<HTMLElement>("a")?.focus(), 350);
    return () => {
      document.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onResize);
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
      window.clearTimeout(t);
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? "Close menu" : "Open menu"}
        className="relative z-[60] flex size-11 items-center justify-center rounded-full border border-cream/20 text-cream transition-colors hover:border-gold"
      >
        <span className="relative block h-3.5 w-5" aria-hidden="true">
          <span
            className={cn(
              "absolute left-0 h-[1.5px] w-5 bg-current transition-all duration-500 ease-premium",
              open ? "top-1/2 -translate-y-1/2 rotate-45" : "top-0",
            )}
          />
          <span
            className={cn(
              "absolute top-1/2 left-0 h-[1.5px] -translate-y-1/2 bg-current transition-all duration-300",
              open ? "w-0 opacity-0" : "w-3.5 opacity-100",
            )}
          />
          <span
            className={cn(
              "absolute left-0 h-[1.5px] w-5 bg-current transition-all duration-500 ease-premium",
              open ? "top-1/2 -translate-y-1/2 -rotate-45" : "top-full -translate-y-full",
            )}
          />
        </span>
      </button>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <m.div
                id={panelId}
                role="dialog"
                aria-label="Site menu"
                initial={{ clipPath: "circle(0% at calc(100% - 2.75rem) 2.75rem)" }}
                animate={{ clipPath: "circle(150% at calc(100% - 2.75rem) 2.75rem)" }}
                exit={{ clipPath: "circle(0% at calc(100% - 2.75rem) 2.75rem)" }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                ref={panelRef}
                className="grain fixed inset-0 z-[45] flex flex-col overflow-y-auto overscroll-contain bg-charcoal px-6 pt-28 pb-10 text-cream lg:hidden"
              >
                <BrandArcs className="pointer-events-none absolute -right-32 bottom-10 size-96 text-gold/10" />
                <ul className="relative flex flex-col gap-1">
                  {NAV_ITEMS.map((item, i) => {
                    const active = isActivePath(pathname, item.href);
                    return (
                      <m.li
                        key={item.href}
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.15 + i * 0.06, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <Link
                          href={item.href}
                          onClick={() => setOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex items-baseline gap-4 border-b border-cream/10 py-4 font-display text-4xl font-light transition-colors",
                            active ? "text-gold" : "text-cream hover:text-gold",
                          )}
                        >
                          <span className="font-sans text-xs tracking-widest text-cream/40">0{i + 1}</span>
                          {item.label}
                        </Link>
                      </m.li>
                    );
                  })}
                </ul>

                <m.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.6 }}
                  className="relative mt-10 space-y-6"
                >
                  <Link
                    href="/#order-online"
                    onClick={() => setOpen(false)}
                    className="flex w-full items-center justify-center rounded-full bg-gold py-4 font-semibold text-charcoal"
                  >
                    Order Online
                  </Link>
                  <div className="flex gap-3">
                    <a
                      href={LINKS.tel}
                      className="flex flex-1 items-center justify-center gap-2 rounded-full border border-cream/20 py-3.5 text-sm"
                    >
                      <Phone className="size-4" aria-hidden="true" /> {CONTACT.phoneDisplay}
                    </a>
                    <a
                      href={LINKS.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Instagram (opens in a new tab)"
                      className="flex size-12 items-center justify-center rounded-full border border-cream/20"
                    >
                      <InstagramIcon className="size-5" />
                    </a>
                  </div>
                  <ul className="space-y-3 text-sm leading-relaxed text-cream/50">
                    {LOCATIONS.map((loc) => (
                      <li key={loc.id}>
                        <span className="font-semibold text-cream/80">{loc.name}:</span>{" "}
                        {loc.full.replace(/, India$/, "")}
                      </li>
                    ))}
                  </ul>
                </m.div>
              </m.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
}
