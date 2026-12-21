import { ok, readJson, route } from "@/server/http";
import { requireAdminId } from "@/server/session";
import { saveSettings } from "@/server/shop-data";
import type { ShopSettings } from "@/types/shop";

export const PUT = route(async (req) => {
  await requireAdminId();
  return ok(await saveSettings(await readJson<Partial<ShopSettings>>(req)));
});
