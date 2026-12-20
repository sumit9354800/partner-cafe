"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

type QtyStepperProps = {
  qty: number;
  onDecrement: () => void;
  onIncrement: () => void;
  label: string;
  size?: "sm" | "md";
  max?: number;
  className?: string;
};

/** − qty + control used on product rows and in the cart. */
export function QtyStepper({ qty, onDecrement, onIncrement, label, size = "md", max, className }: QtyStepperProps) {
  const atMax = max !== undefined && qty >= max;
  return (
    <div
      className={cn(
        "inline-flex items-center overflow-hidden rounded-xl bg-coral font-display font-bold text-white",
        size === "sm" ? "h-8 text-sm" : "h-10",
        className,
      )}
    >
      <button
        type="button"
        onClick={onDecrement}
        aria-label={`Remove one ${label}`}
        className={cn(
          "flex h-full items-center justify-center text-white hover:bg-coral-600",
          size === "sm" ? "w-8" : "w-10",
        )}
      >
        <Minus className="size-4" aria-hidden="true" />
      </button>
      <span key={qty} className="animate-pop min-w-6 text-center tabular-nums" aria-live="polite">
        {qty}
      </span>
      <button
        type="button"
        onClick={onIncrement}
        disabled={atMax}
        aria-label={`Add one more ${label}`}
        className={cn(
          "flex h-full items-center justify-center text-white hover:bg-coral-600 disabled:opacity-40",
          size === "sm" ? "w-8" : "w-10",
        )}
      >
        <Plus className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}
