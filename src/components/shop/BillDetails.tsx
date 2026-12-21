import { Info } from "lucide-react";
import { rupees } from "@/lib/pricing";
import type { OrderTotals } from "@/types/shop";

function FeeValue({ value }: { value: number | null }) {
  if (value === null) return <span className="text-xs font-semibold text-muted">Confirmed by cafe</span>;
  if (value === 0) return <span className="font-semibold text-veg">FREE</span>;
  return <span className="tabular-nums">{rupees(value)}</span>;
}

/** Item total, fees and the amount to pay. */
export function BillDetails({ totals, fulfilment }: { totals: OrderTotals; fulfilment: "delivery" | "pickup" }) {
  const pending = totals.deliveryFee === null || totals.packagingFee === null;
  return (
    <div className="space-y-2.5 text-sm">
      <div className="flex justify-between">
        <span className="text-muted">Item total</span>
        <span className="tabular-nums">{rupees(totals.itemTotal)}</span>
      </div>
      {(totals.discount ?? 0) > 0 && (
        <div className="flex justify-between">
          <span className="text-muted">Coupon discount</span>
          <span className="font-semibold text-veg tabular-nums">−{rupees(totals.discount ?? 0)}</span>
        </div>
      )}
      {fulfilment === "delivery" && (
        <div className="flex justify-between">
          <span className="text-muted">Delivery fee</span>
          <FeeValue value={totals.deliveryFee} />
        </div>
      )}
      {totals.packagingFee !== null && (
        <div className="flex justify-between">
          <span className="text-muted">Packaging</span>
          <FeeValue value={totals.packagingFee} />
        </div>
      )}
      <div className="flex justify-between border-t border-dashed border-line pt-3 text-base font-extrabold">
        <span>To pay</span>
        <span className="tabular-nums">{rupees(totals.grandTotal)}</span>
      </div>
      {pending && fulfilment === "delivery" && (
        <p className="flex gap-2 rounded-xl bg-coral/10 p-3 text-xs leading-relaxed text-muted">
          <Info className="mt-0.5 size-3.5 shrink-0 text-coral" aria-hidden="true" />
          Any delivery charge is confirmed by the cafe when they call to confirm your order.
        </p>
      )}
    </div>
  );
}
