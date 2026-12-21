import { connection } from "next/server";
import { ok, route } from "@/server/http";
import { getCatalog } from "@/server/catalog";
import { getSettings, listPublicCoupons } from "@/server/shop-data";
import { features } from "@/server/env";

/** Everything the public site needs: menu, fees/open outlets, current offers and which logins are on. */
export const GET = route(async () => {
  await connection();
  const [catalog, settings, offers] = await Promise.all([getCatalog(), getSettings(), listPublicCoupons()]);
  return ok({ catalog, settings, offers, features: { google: features.google, email: features.email } });
});
