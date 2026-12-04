"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { AnimatePresence } from "framer-motion";
import * as m from "framer-motion/m";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import type { SiteImage } from "@/types";

/** Masonry gallery with an accessible, keyboard-navigable lightbox. */
const subscribe = () => () => {};

export function GalleryGrid({ images }: { images: SiteImage[] }) {
  // Portal target is only available in the browser.
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const [index, setIndex] = useState<number | null>(null);
  const lastTrigger = useRef<HTMLButtonElement | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    setIndex(null);
    lastTrigger.current?.focus();
  }, []);
  const step = useCallback(
    (dir: 1 | -1) => setIndex((i) => (i === null ? i : (i + dir + images.length) % images.length)),
    [images.length],
  );

  useEffect(() => {
    if (index === null) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [index, close, step]);

  const current = index === null ? null : images[index];

  return (
    <>
      <ul className="columns-1 gap-5 sm:columns-2 lg:columns-3">
        {images.map((image, i) => (
          <li key={image.alt} className="mb-5 break-inside-avoid">
            <m.button
              type="button"
              onClick={(e) => {
                lastTrigger.current = e.currentTarget;
                setIndex(i);
              }}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.8, delay: (i % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="group relative block w-full cursor-zoom-in overflow-hidden rounded-[1.75rem] bg-charcoal-800 text-left"
              aria-label={`Open image: ${image.caption ?? image.alt}`}
            >
              <Image
                src={image.src}
                alt={image.alt}
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                placeholder="blur"
                className="h-auto w-full transition-transform duration-[1.4s] ease-premium group-hover:scale-105"
              />
              <span
                className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                aria-hidden="true"
              />
              <span className="absolute inset-x-0 bottom-0 flex items-center justify-between p-6 text-cream opacity-0 transition-all duration-500 group-hover:opacity-100">
                <span className="font-display text-xl">{image.caption}</span>
                <span className="flex size-10 items-center justify-center rounded-full bg-gold text-charcoal">
                  <Expand className="size-4" aria-hidden="true" />
                </span>
              </span>
            </m.button>
          </li>
        ))}
      </ul>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {current && index !== null && (
              <m.div
                role="dialog"
                aria-modal="true"
                aria-label={current.caption ?? "Image viewer"}
                className="fixed inset-0 z-[70] flex items-center justify-center bg-charcoal/95 p-4 backdrop-blur-sm sm:p-10"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={close}
              >
                <button
                  ref={closeRef}
                  type="button"
                  onClick={close}
                  aria-label="Close image viewer"
                  className="absolute top-5 right-5 z-10 flex size-12 items-center justify-center rounded-full border border-cream/25 text-cream transition-colors hover:border-gold hover:text-gold"
                >
                  <X className="size-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    step(-1);
                  }}
                  aria-label="Previous image"
                  className="absolute left-3 z-10 flex size-12 items-center justify-center rounded-full border border-cream/25 bg-charcoal/60 text-cream transition-colors hover:border-gold hover:text-gold sm:left-8"
                >
                  <ChevronLeft className="size-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    step(1);
                  }}
                  aria-label="Next image"
                  className="absolute right-3 z-10 flex size-12 items-center justify-center rounded-full border border-cream/25 bg-charcoal/60 text-cream transition-colors hover:border-gold hover:text-gold sm:right-8"
                >
                  <ChevronRight className="size-5" aria-hidden="true" />
                </button>

                <m.figure
                  key={index}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="flex max-h-full flex-col items-center"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Image
                    src={current.src}
                    alt={current.alt}
                    sizes="90vw"
                    className="h-auto max-h-[78vh] w-auto rounded-2xl object-contain"
                  />
                  <figcaption className="mt-5 text-center text-sm text-cream/70">
                    {current.caption}
                    <span className="ml-3 text-cream/40">
                      {index + 1} / {images.length}
                    </span>
                  </figcaption>
                </m.figure>
              </m.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
