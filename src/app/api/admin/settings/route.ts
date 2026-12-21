import { ok, readJson, route } from "@/server/http";
import { requireAdminId } from "@/server/session";
import { refreshShopPages } from "@/server/shop-snapshot";
import { saveSettings } from "@/server/shop-data";
import type { ShopSettings } from "@/types/shop";

export const PUT = route(async (req) => {
  await requireAdminId();
  const result = await saveSettings(await readJson<Partial<ShopSettings>>(req));
  refreshShopPages();
  return ok(result);
});
