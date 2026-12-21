import { uid } from "@/lib/storage";
import { sanitize } from "@/lib/validation";
import { normaliseCode } from "@/lib/coupons";
import { couponsStore } from "@/services/stores";
import type { Coupon, Result } from "@/types/shop";

export type CouponInput = Omit<Coupon, "id" | "createdAt"> & { id?: string };

export function saveCoupon(input: CouponInput): Result<Coupon> {
  const code = normaliseCode(input.code);
  if (!/^[A-Z0-9]{3,15}$/.test(code))
    return { ok: false, error: "Code: 3–15 letters or numbers, no spaces.", field: "code" };
  if (couponsStore.get().some((c) => c.code === code && c.id !== input.id))
    return { ok: false, error: "Another offer already uses this code.", field: "code" };
  if (!Number.isInteger(input.value) || input.value < 1)
    return { ok: false, error: "Enter a discount value.", field: "value" };
  if (input.type === "percent" && input.value > 90)
    return { ok: false, error: "Percent discount can be at most 90%.", field: "value" };
  const coupon: Coupon = {
    id: input.id ?? uid("cp_"),
    code,
    description: sanitize(input.description).slice(0, 120),
    type: input.type,
    value: input.value,
    maxDiscount: input.type === "percent" ? input.maxDiscount : null,
    minOrder: input.minOrder,
    expiresOn: input.expiresOn,
    oncePerCustomer: input.oncePerCustomer,
    active: input.active,
    createdAt: couponsStore.get().find((c) => c.id === input.id)?.createdAt ?? new Date().toISOString(),
  };
  couponsStore.set((list) =>
    list.some((c) => c.id === coupon.id) ? list.map((c) => (c.id === coupon.id ? coupon : c)) : [coupon, ...list],
  );
  return { ok: true, data: coupon };
}

export function deleteCoupon(id: string) {
  couponsStore.set((list) => list.filter((c) => c.id !== id));
}

export function toggleCoupon(id: string, active: boolean) {
  couponsStore.set((list) => list.map((c) => (c.id === id ? { ...c, active } : c)));
}
