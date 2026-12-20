"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence } from "framer-motion";
import * as m from "framer-motion/m";
import { Bike, ShoppingBag, X, Check } from "lucide-react";
import { LOCATIONS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useHydrated, usePrefs } from "@/hooks/useShop";
import type { FulfilmentMode } from "@/types/shop";
import { Portal } from "@/components/shop/Portal";
import { MASCOT as mascot } from "@/data/images";

const SHOW_ON = ["/", "/menu"];

/** First-visit "Select service" sheet: Delivery or Pickup, and which outlet. */
export function ServiceModal() {
  const hydrated = useHydrated();
  const pathname = usePathname();
  const { chosen, fulfilment, outletId, setFulfilment, setOutlet, markChosen } = usePrefs();
  const [mode, setMode] = useState<FulfilmentMode>(fulfilment);
  const [outlet, setOutletLocal] = useState(outletId);
  const [dismissed, setDismissed] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const open = hydrated && !chosen && !dismissed && SHOW_ON.includes(pathname);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDismissed(true);
    document.addEventListener("keydown", onKey);
    const t = window.setTimeout(() => dialogRef.current?.querySelector<HTMLElement>("[role=radio]")?.focus(), 300);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.clearTimeout(t);
    };
  }, [open]);

  const confirm = () => {
    setFulfilment(mode);
    setOutlet(outlet);
    markChosen();
  };

  const options: Array<{ id: FulfilmentMode; label: string; sub: string; icon: typeof Bike }> = [
    { id: "delivery", label: "Delivery", sub: "To your door", icon: Bike },
    { id: "pickup", label: "Pickup", sub: "Collect at outlet", icon: ShoppingBag },
  ];

  return (
    <Portal>
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[75] flex items-end justify-center sm:items-center sm:p-6">
            <m.div
              className="absolute inset-0 bg-night/80"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDismissed(true)}
              aria-hidden="true"
            />
            <m.div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="service-title"
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 60, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="relative w-full max-w-md rounded-t-3xl border border-line bg-surface p-6 pb-8 text-center sm:rounded-3xl sm:p-8"
            >
              <button
                type="button"
                onClick={() => setDismissed(true)}
                aria-label="Close"
                className="absolute top-4 right-4 flex size-10 items-center justify-center rounded-full bg-elevated text-white hover:bg-line"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
              <Image src={mascot} alt="" className="mx-auto h-20 w-auto" sizes="80px" />
              <h2 id="service-title" className="impact mt-4 text-4xl">
                Select service
              </h2>
              <p className="mt-1 text-sm text-muted">How would you like your food today?</p>

              <div role="radiogroup" aria-label="Service" className="mt-6 grid grid-cols-2 gap-3">
                {options.map(({ id, label, sub, icon: Icon }) => {
                  const active = mode === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setMode(id)}
                      className={cn(
                        "relative flex flex-col items-center gap-2 rounded-2xl border-2 px-3 py-5 transition-colors",
                        active ? "border-coral bg-coral/10" : "border-line bg-elevated hover:border-white/30",
                      )}
                    >
                      {active && (
                        <span className="absolute top-2.5 right-2.5 flex size-5 items-center justify-center rounded-full bg-coral">
                          <Check className="size-3.5" aria-hidden="true" />
                        </span>
                      )}
                      <Icon
                        className={cn("size-9", active ? "text-coral" : "text-white")}
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                      <span className="font-display text-base font-bold">{label}</span>
                      <span className="text-xs text-muted">{sub}</span>
                    </button>
                  );
                })}
              </div>

              <label className="mt-5 block text-left">
                <span className="mb-1.5 block text-xs font-semibold tracking-[0.1em] text-muted uppercase">
                  {mode === "pickup" ? "Pick up from" : "Order from outlet"}
                </span>
                <select
                  value={outlet}
                  onChange={(e) => setOutletLocal(e.target.value)}
                  className="w-full rounded-xl border border-line bg-elevated px-4 py-3.5 font-semibold text-white outline-none focus:border-coral"
                >
                  {LOCATIONS.map((l) => (
                    <option key={l.id} value={l.id}>
                      Partner&apos;s Cafe, {l.name}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                onClick={confirm}
                className="mt-6 h-13 w-full rounded-xl bg-coral py-4 font-display text-base font-bold text-white transition-colors hover:bg-coral-600"
              >
                Continue
              </button>
            </m.div>
          </div>
        )}
      </AnimatePresence>
    </Portal>
  );
}
