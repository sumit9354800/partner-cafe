"use client";

import { useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import * as m from "framer-motion/m";
import { ArrowUp } from "lucide-react";

/** Back-to-top button that appears after the visitor scrolls down. */
export function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 700);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollUp = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <AnimatePresence>
      {visible && (
        <m.button
          type="button"
          onClick={scrollUp}
          aria-label="Back to top"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.35 }}
          className="fixed right-8 bottom-28 z-40 hidden size-11 lg:flex items-center justify-center rounded-full border border-gold/40 bg-charcoal/90 text-gold shadow-lg backdrop-blur-sm transition-colors hover:bg-gold hover:text-charcoal"
        >
          <ArrowUp className="size-4" aria-hidden="true" />
        </m.button>
      )}
    </AnimatePresence>
  );
}
