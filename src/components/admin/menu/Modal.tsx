"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import * as m from "framer-motion/m";
import { X } from "lucide-react";
import { Portal } from "@/components/shop/Portal";

/** Right-side panel used for the item and category editors. */
export function SidePanel({
  title,
  onClose,
  children,
  footer,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    ref.current?.querySelector<HTMLElement>("input,select,textarea")?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  return (
    <Portal>
      <div className="fixed inset-0 z-[60] flex justify-end">
        <m.div
          className="absolute inset-0 bg-night/75"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={onClose}
          aria-hidden="true"
        />
        <m.div
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-label={title}
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 36 }}
          className="relative flex h-full w-full max-w-2xl flex-col border-l border-line bg-surface"
        >
          <header className="flex items-center justify-between gap-4 border-b border-line px-6 py-4">
            <h2 className="text-xl font-extrabold">{title}</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex size-10 items-center justify-center rounded-full bg-elevated hover:bg-line"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </header>
          <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
          <footer className="flex flex-wrap items-center gap-3 border-t border-line px-6 py-4">{footer}</footer>
        </m.div>
      </div>
    </Portal>
  );
}

export function FormSection({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="border-b border-line py-5 first:pt-0 last:border-b-0">
      <h3 className="text-sm font-bold">{title}</h3>
      {hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}
