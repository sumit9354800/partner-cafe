import { ok, readJson, route } from "@/server/http";
import { requireAdminId } from "@/server/session";
import { refreshShopPages } from "@/server/shop-snapshot";
import { changeCatalog } from "@/server/catalog";
import type { CatalogOp } from "@/lib/catalog-ops";

/** One menu change from the admin CMS, e.g. { op: "saveProduct", input: {...} }. Photos ride along, so the limit is larger. */
export const POST = route(async (req) => {
  await requireAdminId();
  const action = await readJson<CatalogOp>(req, 8 * 1024 * 1024);
  const result = await changeCatalog(action);
  refreshShopPages();
  return ok(result);
});
