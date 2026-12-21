import { api } from "@/services/api";
import { adminCouponsStore, shopStore } from "@/services/stores";
import type { Coupon, Result } from "@/types/shop";

export type CouponInput = Omit<Coupon, "id" | "createdAt"> & { id?: string };

const afterChange = () => {
  void adminCouponsStore.refresh();
  void shopStore.refresh(); // the public offers list
};

export async function saveCoupon(input: CouponInput): Promise<Result<Coupon>> {
  const res = await api<Coupon>("POST", "/api/admin/coupons", input);
  if (res.ok) afterChange();
  return res;
}

export async function deleteCoupon(id: string): Promise<Result<true>> {
  adminCouponsStore.setData((list) => list.filter((c) => c.id !== id));
  const res = await api<true>("DELETE", `/api/admin/coupons/${encodeURIComponent(id)}`);
  afterChange();
  return res;
}

export async function toggleCoupon(id: string, active: boolean): Promise<Result<true>> {
  adminCouponsStore.setData((list) => list.map((c) => (c.id === id ? { ...c, active } : c)));
  const res = await api<true>("PATCH", `/api/admin/coupons/${encodeURIComponent(id)}`, { active });
  afterChange();
  return res;
}
