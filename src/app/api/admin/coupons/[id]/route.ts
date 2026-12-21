import { ok, readJson, route } from "@/server/http";
import { requireAdminId } from "@/server/session";
import { deleteCoupon, setCouponActive } from "@/server/shop-data";

type Ctx = { params: Promise<{ id: string }> };

/** Switches an offer on or off. */
export const PATCH = route<Ctx>(async (req, { params }) => {
  await requireAdminId();
  const body = await readJson<{ active?: boolean }>(req);
  await setCouponActive((await params).id, Boolean(body.active));
  return ok(true);
});

export const DELETE = route<Ctx>(async (_req, { params }) => {
  await requireAdminId();
  await deleteCoupon((await params).id);
  return ok(true);
});
