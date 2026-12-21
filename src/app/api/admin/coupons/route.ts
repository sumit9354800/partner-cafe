import { ok, readJson, route } from "@/server/http";
import { requireAdminId } from "@/server/session";
import { listCoupons, saveCoupon, type CouponInput } from "@/server/shop-data";

export const GET = route(async () => {
  await requireAdminId();
  return ok(await listCoupons());
});

/** Creates an offer, or updates one when `id` is given. */
export const POST = route(async (req) => {
  await requireAdminId();
  return ok(await saveCoupon(await readJson<CouponInput>(req)));
});
