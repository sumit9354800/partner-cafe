"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, useReducedMotion } from "framer-motion";
import * as m from "framer-motion/m";
import type { SiteImage } from "@/types";
import { cn } from "@/lib/utils";

const INTERVAL = 5000;

/** Cross-fading hero photos with caption and dot controls. Autoplay pauses on hover/focus and for reduced motion. */
export function HeroSlideshow({ slides, className }: { slides: SiteImage[]; className?: string }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (paused || reduce || slides.length < 2) return;
    const id = window.setTimeout(() => setIndex((i) => (i + 1) % slides.length), INTERVAL);
    return () => window.clearTimeout(id);
  }, [index, paused, reduce, slides.length]);

  const current = slides[index];

  return (
    <div
      className={cn("group relative overflow-hidden bg-charcoal-800", className)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      role="region"
      aria-roledescription="carousel"
      aria-label="Photos from Partner's Cafe"
    >
      {/* First slide is server-rendered for a fast first paint */}
      <Image
        src={slides[0].src}
        alt={index === 0 ? slides[0].alt : ""}
        fill
        priority
        sizes="(min-width: 1024px) 560px, 90vw"
        placeholder="blur"
        className="object-cover"
        style={{ objectPosition: slides[0].position }}
      />
      <AnimatePresence initial={false}>
        {index !== 0 && (
          <m.div
            key={index}
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          >
            <Image
              src={current.src}
              alt={current.alt}
              fill
              sizes="(min-width: 1024px) 560px, 90vw"
              placeholder="blur"
              className="object-cover"
              style={{ objectPosition: current.position }}
            />
          </m.div>
        )}
      </AnimatePresence>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-charcoal/80 to-transparent"
      />

      <div className="absolute right-5 bottom-5 left-[46%] flex flex-col items-end gap-2 text-right sm:right-7 sm:bottom-7">
        <AnimatePresence mode="wait">
          <m.p
            key={index}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.4 }}
            className="font-display text-xl text-cream italic sm:text-2xl"
            aria-live="polite"
          >
            {current.caption}
          </m.p>
        </AnimatePresence>
        <div className="flex shrink-0 gap-1.5">
          {slides.map((slide, i) => (
            <button
              key={slide.alt}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show photo ${i + 1} of ${slides.length}`}
              aria-current={i === index ? "true" : undefined}
              className="flex h-6 items-center"
            >
              <span
                className={cn(
                  "block h-1.5 rounded-full transition-all duration-500",
                  i === index ? "w-7 bg-gold" : "w-1.5 bg-cream/50 hover:bg-cream",
                )}
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
