import "server-only";
import { run, select, selectOne } from "@/server/db";
import { newId } from "@/server/crypto";
import { HttpError } from "@/server/http";
import { LOCATIONS } from "@/lib/constants";
import { isExpired, normaliseCode } from "@/lib/coupons";
import { sanitize } from "@/lib/validation";
import type { Coupon, ShopSettings } from "@/types/shop";

/* --------------------------------- Settings --------------------------------- */

export async function getSettings(): Promise<Partial<ShopSettings>> {
  const row = await selectOne<{ value: string }>("SELECT value FROM settings WHERE name = 'shop'");
  try {
    return row ? (JSON.parse(row.value) as Partial<ShopSettings>) : {};
  } catch {
    return {};
  }
}

const money = (v: unknown, field: string): number | null => {
  if (v === null) return null;
  if (typeof v !== "number" || !Number.isInteger(v) || v < 0 || v > 100_000)
    throw new HttpError(400, "Use whole rupees between 0 and 1,00,000.", field);
  return v;
};

export async function saveSettings(patch: Partial<ShopSettings>) {
  const current = await getSettings();
  const next: Partial<ShopSettings> = { ...current };
  for (const key of ["deliveryFee", "freeDeliveryAbove", "packagingFee", "minOrderForDelivery"] as const) {
    if (key in patch) next[key] = money(patch[key], key);
  }
  if (patch.outletsOpen && typeof patch.outletsOpen === "object") {
    next.outletsOpen = { ...current.outletsOpen };
    for (const l of LOCATIONS) if (l.id in patch.outletsOpen) next.outletsOpen[l.id] = Boolean(patch.outletsOpen[l.id]);
  }
  await run("INSERT INTO settings (name, value) VALUES ('shop', ?) ON DUPLICATE KEY UPDATE value = VALUES(value)", [
    JSON.stringify(next),
  ]);
  return next;
}

/* ---------------------------------- Coupons --------------------------------- */

type CouponRow = {
  id: string;
  code: string;
  description: string;
  type: string;
  value: number;
  max_discount: number | null;
  min_order: number | null;
  expires_on: Date | string | null;
  once_per_customer: number;
  active: number;
  created_at: Date;
};

const isoDate = (d: Date | string | null) => {
  if (!d) return null;
  if (typeof d === "string") return d.slice(0, 10);
  return d.toISOString().slice(0, 10);
};

const toCoupon = (r: CouponRow): Coupon => ({
  id: r.id,
  code: r.code,
  description: r.description,
  type: r.type === "percent" ? "percent" : "flat",
  value: r.value,
  maxDiscount: r.max_discount,
  minOrder: r.min_order,
  expiresOn: isoDate(r.expires_on),
  oncePerCustomer: r.once_per_customer === 1,
  active: r.active === 1,
  createdAt: r.created_at.toISOString(),
});

export async function listCoupons() {
  return (await select<CouponRow>("SELECT * FROM coupons ORDER BY created_at DESC")).map(toCoupon);
}

/** Offers anyone can see: switched on and not expired. */
export async function listPublicCoupons() {
  return (await listCoupons()).filter((c) => c.active && !isExpired(c));
}

export async function findCoupon(code: string) {
  const row = await selectOne<CouponRow>("SELECT * FROM coupons WHERE code = ?", [normaliseCode(code)]);
  return row ? toCoupon(row) : undefined;
}

export type CouponInput = Omit<Coupon, "id" | "createdAt"> & { id?: string };

export async function saveCoupon(input: CouponInput): Promise<Coupon> {
  const code = normaliseCode(String(input.code ?? ""));
  if (!/^[A-Z0-9]{3,15}$/.test(code)) throw new HttpError(400, "Code: 3–15 letters or numbers, no spaces.", "code");
  const type = input.type === "percent" ? "percent" : "flat";
  const value = Number(input.value);
  if (!Number.isInteger(value) || value < 1 || value > 100_000)
    throw new HttpError(400, "Enter a discount value.", "value");
  if (type === "percent" && value > 90) throw new HttpError(400, "Percent discount can be at most 90%.", "value");
  const optInt = (v: unknown, field: string) => {
    if (v === null || v === undefined || v === "") return null;
    const n = Number(v);
    if (!Number.isInteger(n) || n < 1 || n > 100_000) throw new HttpError(400, "Use whole rupees.", field);
    return n;
  };
  const maxDiscount = type === "percent" ? optInt(input.maxDiscount, "maxDiscount") : null;
  const minOrder = optInt(input.minOrder, "minOrder");
  const expiresOn = input.expiresOn && /^\d{4}-\d{2}-\d{2}$/.test(input.expiresOn) ? input.expiresOn : null;
  const description = sanitize(String(input.description ?? "")).slice(0, 120);

  const clash = await selectOne<{ id: string }>("SELECT id FROM coupons WHERE code = ?", [code]);
  if (clash && clash.id !== input.id) throw new HttpError(400, "Another offer already uses this code.", "code");

  const values = [
    code,
    description,
    type,
    value,
    maxDiscount,
    minOrder,
    expiresOn,
    input.oncePerCustomer ? 1 : 0,
    input.active ? 1 : 0,
  ];
  let id = input.id;
  if (id) {
    const res = await run(
      `UPDATE coupons SET code=?, description=?, type=?, value=?, max_discount=?, min_order=?, expires_on=?,
       once_per_customer=?, active=? WHERE id = ?`,
      [...values, id],
    );
    if (res.affectedRows === 0) throw new HttpError(404, "This offer was deleted. Please reload the page.");
  } else {
    id = newId("cp_");
    await run(
      `INSERT INTO coupons (code, description, type, value, max_discount, min_order, expires_on, once_per_customer, active, id, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [...values, id, new Date()],
    );
  }
  const row = await selectOne<CouponRow>("SELECT * FROM coupons WHERE id = ?", [id]);
  return toCoupon(row!);
}

export async function deleteCoupon(id: string) {
  await run("DELETE FROM coupons WHERE id = ?", [id]);
}

export async function setCouponActive(id: string, active: boolean) {
  await run("UPDATE coupons SET active = ? WHERE id = ?", [active ? 1 : 0, id]);
}
