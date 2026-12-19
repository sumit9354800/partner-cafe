"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import Image from "next/image";
import { AnimatePresence } from "framer-motion";
import * as m from "framer-motion/m";
import { X } from "lucide-react";
import { STORE } from "@/config/store";
import { rupees } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { useCart } from "@/hooks/useShop";
import type { Product, Variant } from "@/types/shop";
import { DietMark } from "@/components/shared/DietMark";
import { Portal } from "@/components/shop/Portal";
import { QtyStepper } from "@/components/shop/QtyStepper";
import { useToast } from "@/components/shop/Toaster";

const SheetContext = createContext<(product: Product) => void>(() => {});

/** Opens the "customise & add" sheet for a product. */
export function useProductSheet() {
  return useContext(SheetContext);
}

export function ProductSheetProvider({ children }: { children: ReactNode }) {
  const [product, setProduct] = useState<Product | null>(null);
  const open = useCallback((p: Product) => setProduct(p), []);
  return (
    <SheetContext.Provider value={open}>
      {children}
      <Portal>
        <AnimatePresence>
          {product && <CustomiseSheet key={product.id} product={product} onClose={() => setProduct(null)} />}
        </AnimatePresence>
      </Portal>
    </SheetContext.Provider>
  );
}

function findVariant(product: Product, selection: Record<string, string>): Variant | undefined {
  return product.variants.find((v) => Object.entries(v.attrs).every(([k, val]) => selection[k] === val));
}

/** Label for a choice that doesn't exist with the current selection, e.g. "Full only · ₹190". */
function fallbackLabel(product: Product, groupId: string, value: string) {
  const alt = product.variants.find((v) => v.attrs[groupId] === value);
  if (!alt) return "Not available";
  const other = Object.entries(alt.attrs).find(([k]) => k !== groupId)?.[1];
  return other ? `${other} only · ${rupees(alt.price)}` : rupees(alt.price);
}

function CustomiseSheet({ product, onClose }: { product: Product; onClose: () => void }) {
  const { add } = useCart();
  const toast = useToast();
  const dialogRef = useRef<HTMLDivElement>(null);
  const [qty, setQty] = useState(1);
  const [selection, setSelection] = useState<Record<string, string>>(() => ({ ...product.variants[0]?.attrs }));

  const variant = useMemo(() => findVariant(product, selection), [product, selection]);

  /** Whether choosing `value` for `groupId` (keeping other choices) yields a real variant. */
  const isAvailable = (groupId: string, value: string) =>
    product.variants.some((v) =>
      Object.entries({ ...selection, [groupId]: value }).every(([k, val]) => !(k in v.attrs) || v.attrs[k] === val),
    );

  const choose = (groupId: string, value: string) => {
    const next = { ...selection, [groupId]: value };
    if (findVariant(product, next)) return setSelection(next);
    // Keep the new choice and pick the first variant that matches it (e.g. Platter → Full).
    const fallback = product.variants.find((v) => v.attrs[groupId] === value);
    if (fallback) setSelection({ ...fallback.attrs });
  };

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>("button:not([disabled]), [href]");
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    window.setTimeout(() => dialogRef.current?.querySelector<HTMLElement>("button")?.focus(), 50);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      prevFocus?.focus?.();
    };
  }, [onClose]);

  const confirm = () => {
    if (!variant) return;
    add(product.id, variant.id, qty);
    toast(`${qty} × ${product.name} added`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6">
      <m.div
        className="absolute inset-0 bg-charcoal/60 backdrop-blur-[2px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        aria-hidden="true"
      />
      <m.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheet-title"
        initial={{ y: "100%", opacity: 0.6 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: "100%", opacity: 0 }}
        transition={{ type: "spring", stiffness: 320, damping: 34 }}
        className="relative flex max-h-[92svh] w-full max-w-lg flex-col overflow-hidden rounded-t-[2rem] bg-cream shadow-2xl sm:rounded-[2rem]"
      >
        {product.image && (
          <div className="relative h-40 shrink-0 sm:h-48">
            <Image
              src={product.image.src}
              alt={product.image.alt}
              fill
              sizes="512px"
              placeholder="blur"
              className="object-cover"
              style={{ objectPosition: product.image.position }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-cream via-transparent to-transparent" />
          </div>
        )}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 z-10 flex size-10 items-center justify-center rounded-full bg-charcoal/80 text-cream backdrop-blur-sm hover:bg-charcoal"
        >
          <X className="size-5" aria-hidden="true" />
        </button>

        <div className="overflow-y-auto px-6 pt-5 pb-6">
          <div className="flex items-center gap-2.5">
            {product.diet && <DietMark diet={product.diet} />}
            <h2 id="sheet-title" className="font-display text-3xl">
              {product.name}
            </h2>
          </div>
          {product.description && <p className="mt-2 text-sm text-charcoal/60">{product.description}</p>}

          {product.options.map((group) => (
            <fieldset key={group.id} className="mt-6">
              <legend className="mb-3 flex w-full items-center justify-between text-xs font-semibold tracking-[0.2em] text-charcoal/55 uppercase">
                {group.label}
                <span className="rounded-full bg-charcoal/5 px-2 py-0.5 text-[0.6rem] tracking-wider">Required</span>
              </legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {group.values.map((value) => {
                  const selected = selection[group.id] === value;
                  const available = isAvailable(group.id, value);
                  const v = findVariant(product, { ...selection, [group.id]: value });
                  return (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={selected}
                      disabled={!available && group.id === "size"}
                      onClick={() => choose(group.id, value)}
                      className={cn(
                        "flex flex-col items-start rounded-2xl border px-4 py-3 text-left transition-all duration-200",
                        selected
                          ? "border-gold bg-gold/15 ring-2 ring-gold/40"
                          : "border-charcoal/12 bg-white hover:border-charcoal/30",
                        "disabled:cursor-not-allowed disabled:opacity-35",
                      )}
                    >
                      <span className="text-sm font-semibold">{value}</span>
                      <span className="text-xs text-charcoal/55">
                        {v ? rupees(v.price) : fallbackLabel(product, group.id, value)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ))}
        </div>

        <div className="flex items-center gap-3 border-t border-charcoal/10 bg-white px-6 py-4">
          <QtyStepper
            qty={qty}
            label={product.name}
            max={STORE.maxQtyPerLine}
            onDecrement={() => setQty((q) => Math.max(1, q - 1))}
            onIncrement={() => setQty((q) => Math.min(STORE.maxQtyPerLine, q + 1))}
          />
          <button
            type="button"
            onClick={confirm}
            disabled={!variant}
            className="flex h-12 flex-1 items-center justify-between rounded-2xl bg-gold px-5 font-bold text-charcoal transition-colors hover:bg-gold-300 disabled:opacity-50"
          >
            <span>Add item</span>
            <span className="tabular-nums">{variant ? rupees(variant.price * qty) : "—"}</span>
          </button>
        </div>
      </m.div>
    </div>
  );
}
