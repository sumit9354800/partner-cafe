import { rupees } from "@/lib/pricing";
import type { Coupon, Order, Result } from "@/types/shop";

/** Has this customer used the code on an order that wasn't cancelled? */
export function usedCoupon(orders: Order[], code: string) {
  return orders.some((o) => o.status !== "cancelled" && o.coupon?.code === code);
}

export function normaliseCode(code: string) {
  return code.trim().toUpperCase().replace(/\s+/g, "");
}

export function isExpired(c: Coupon, now = new Date()) {
  return c.expiresOn !== null && new Date(`${c.expiresOn}T23:59:59`) < now;
}

export function describeCoupon(c: Coupon) {
  const off =
    c.type === "flat"
      ? `${rupees(c.value)} off`
      : `${c.value}% off${c.maxDiscount ? ` up to ${rupees(c.maxDiscount)}` : ""}`;
  return `${off}${c.minOrder ? ` on orders above ${rupees(c.minOrder)}` : ""}`;
}

/**
 * Checks a coupon for this cart and returns the discount in ₹.
 * `alreadyUsed`: the customer has used this code before (matters for once-per-customer offers).
 */
export function evaluateCoupon(coupon: Coupon | undefined, itemTotal: number, alreadyUsed: boolean): Result<number> {
  if (!coupon || !coupon.active) return { ok: false, error: "This code isn't valid." };
  if (isExpired(coupon)) return { ok: false, error: "This offer has expired." };
  if (coupon.minOrder !== null && itemTotal < coupon.minOrder)
    return { ok: false, error: `Add ${rupees(coupon.minOrder - itemTotal)} more to use ${coupon.code}.` };
  if (coupon.oncePerCustomer && alreadyUsed) return { ok: false, error: `You've already used ${coupon.code}.` };
  let discount = coupon.type === "flat" ? coupon.value : Math.round((itemTotal * coupon.value) / 100);
  if (coupon.type === "percent" && coupon.maxDiscount !== null) discount = Math.min(discount, coupon.maxDiscount);
  return { ok: true, data: Math.min(discount, itemTotal) };
}
