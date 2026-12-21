"use client";

import { useMemo, useState } from "react";
import { BadgePercent, Check, X } from "lucide-react";
import { describeCoupon, evaluateCoupon, isExpired, normaliseCode, usedCoupon } from "@/lib/coupons";
import { rupees } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { useMyOrders, useStore } from "@/hooks/useShop";
import { couponsStore } from "@/services/stores";

/** Coupon entry + list of available offers. Reports the applied code and discount upward. */
export function CouponBox({
  itemTotal,
  code,
  onChange,
}: {
  itemTotal: number;
  code: string | null;
  onChange: (code: string | null) => void;
}) {
  const coupons = useStore(couponsStore);
  const orders = useMyOrders();
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string>();
  const offers = useMemo(() => coupons.filter((c) => c.active && !isExpired(c)), [coupons]);

  const applied = code ? coupons.find((c) => c.code === code) : undefined;
  const result = applied ? evaluateCoupon(applied, itemTotal, usedCoupon(orders, applied.code)) : null;

  const apply = (raw: string) => {
    const c = normaliseCode(raw);
    if (!c) return;
    const res = evaluateCoupon(
      coupons.find((x) => x.code === c),
      itemTotal,
      usedCoupon(orders, c),
    );
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setError(undefined);
    setDraft("");
    onChange(c);
  };

  return (
    <div>
      {applied && result ? (
        <div
          className={cn(
            "flex items-center gap-3 rounded-xl border p-4",
            result.ok ? "border-veg/60 bg-veg/10" : "border-coral/60 bg-coral/10",
          )}
        >
          {result.ok ? (
            <Check className="size-5 text-veg" aria-hidden="true" />
          ) : (
            <X className="size-5 text-coral" aria-hidden="true" />
          )}
          <span className="flex-1 text-sm">
            <b>{applied.code}</b>{" "}
            {result.ok ? (
              <>applied · you save {rupees(result.data)}</>
            ) : (
              <span className="text-coral-300">{result.error}</span>
            )}
          </span>
          <button
            type="button"
            onClick={() => onChange(null)}
            className="text-sm font-semibold text-muted hover:text-white"
          >
            Remove
          </button>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            apply(draft);
          }}
          className="flex gap-2"
        >
          <label className="relative flex flex-1 items-center">
            <span className="sr-only">Coupon code</span>
            <BadgePercent className="pointer-events-none absolute left-3.5 size-4 text-muted" aria-hidden="true" />
            <input
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value.toUpperCase());
                setError(undefined);
              }}
              placeholder="Enter coupon code"
              className="h-12 w-full rounded-xl border border-line bg-elevated pr-3 pl-10 font-semibold tracking-wider uppercase outline-none placeholder:font-normal placeholder:tracking-normal placeholder:normal-case placeholder:text-muted focus:border-coral"
            />
          </label>
          <button type="submit" className="h-12 rounded-xl border border-line px-5 font-bold hover:border-coral">
            Apply
          </button>
        </form>
      )}
      {error && <p className="mt-2 text-sm text-coral-300">{error}</p>}
      {!applied && offers.length > 0 && (
        <ul className="mt-4 space-y-2">
          {offers.map((c) => (
            <li key={c.id} className="flex items-center gap-3 rounded-xl border border-dashed border-line p-3">
              <span className="rounded-md bg-coral px-2 py-1 text-xs font-bold tracking-wider text-white">
                {c.code}
              </span>
              <span className="min-w-0 flex-1 text-sm">
                <span className="block font-semibold">{describeCoupon(c)}</span>
                {c.description && <span className="block truncate text-xs text-muted">{c.description}</span>}
              </span>
              <button
                type="button"
                onClick={() => apply(c.code)}
                className="-my-2 inline-flex min-h-10 shrink-0 items-center px-2 text-sm font-bold text-coral-300 hover:underline"
              >
                Apply
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
