import "server-only";
import { cacheLife, cacheTag, revalidateTag } from "next/cache";
import { getCatalog } from "@/server/catalog";
import { getSettings, listPublicCoupons } from "@/server/shop-data";
import { features } from "@/server/env";
import type { ShopData } from "@/types/shop";

/** Cache tag for everything in the shop snapshot. Admin changes call revalidateTag(SHOP_TAG, …). */
export const SHOP_TAG = "shop";

/**
 * Menu, settings and offers straight from the database, cached so pages stay
 * fast. Admin changes clear the cache at once; otherwise it refreshes every minute.
 * Returns null (and the browser loads the data itself) if the database can't be reached.
 */
export async function getShopSnapshot(): Promise<ShopData | null> {
  "use cache";
  cacheTag(SHOP_TAG);
  cacheLife({ stale: 30, revalidate: 60, expire: 3600 });
  try {
    const [catalog, settings, offers] = await Promise.all([getCatalog(), getSettings(), listPublicCoupons()]);
    return { catalog, settings, offers, features: { google: features.google, email: features.email } };
  } catch (e) {
    console.error("[shop] couldn't load the menu from the database:", (e as Error)?.message);
    cacheLife("seconds"); // try again soon instead of keeping an empty result for a minute
    return null;
  }
}

/** Call after any admin change to the menu, settings or offers: the next page load shows it. */
export function refreshShopPages() {
  revalidateTag(SHOP_TAG, { expire: 0 });
}
