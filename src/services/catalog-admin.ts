import { api } from "@/services/api";
import { shopStore } from "@/services/stores";
import { applyCatalogOp, type CatalogOp, type CategoryInput, type ProductInput } from "@/lib/catalog-ops";
import type { CatalogRecord, CategoryRecord, ProductRecord, Result } from "@/types/shop";

export { buildVariants, variantKey, type ProductInput, type CategoryInput } from "@/lib/catalog-ops";

/**
 * Menu CMS actions. Quick changes (stock switch, reordering, delete) show
 * instantly and are put back if the server says no; saves with photos wait
 * for the server.
 */

type Saved = { catalog: CatalogRecord; product?: ProductRecord; category?: CategoryRecord };

async function send(action: CatalogOp, optimistic: boolean): Promise<Result<Saved>> {
  const before = shopStore.get().data.catalog;
  if (optimistic) {
    const local = applyCatalogOp(before, action);
    if (!local.ok) return local;
    shopStore.setData((s) => ({ ...s, catalog: local.data.catalog }));
  }
  const res = await api<Saved>("POST", "/api/admin/catalog", action);
  if (res.ok) shopStore.setData((s) => ({ ...s, catalog: res.data.catalog }));
  else {
    if (optimistic) shopStore.setData((s) => ({ ...s, catalog: before }));
    void shopStore.refresh();
  }
  return res;
}

export async function saveProduct(input: ProductInput): Promise<Result<ProductRecord>> {
  const res = await send({ op: "saveProduct", input }, false);
  return res.ok ? { ok: true, data: res.data.product! } : res;
}

export const deleteProduct = (id: string) => send({ op: "deleteProduct", id }, true);

export async function duplicateProduct(id: string): Promise<ProductRecord | undefined> {
  const res = await send({ op: "duplicateProduct", id }, false);
  return res.ok ? res.data.product : undefined;
}

export const setAvailability = (id: string, available: boolean) => send({ op: "setAvailability", id, available }, true);
export const markAllAvailable = () => send({ op: "markAllAvailable" }, true);
export const moveProduct = (id: string, dir: -1 | 1) => send({ op: "moveProduct", id, dir }, true);

export async function saveCategory(input: CategoryInput): Promise<Result<CategoryRecord>> {
  const res = await send({ op: "saveCategory", input }, false);
  return res.ok ? { ok: true, data: res.data.category! } : res;
}

export const deleteCategory = (id: string, moveTo: string | "delete") =>
  send({ op: "deleteCategory", id, moveTo }, true);
export const moveCategory = (id: string, dir: -1 | 1) => send({ op: "moveCategory", id, dir }, true);
export const resetCatalog = () => send({ op: "reset" }, false);

export function exportCatalog(): string {
  return JSON.stringify(shopStore.get().data.catalog, null, 2);
}

export async function importCatalog(json: string): Promise<Result<true>> {
  let catalog: CatalogRecord;
  try {
    catalog = JSON.parse(json) as CatalogRecord;
  } catch {
    return { ok: false, error: "Couldn't read that file." };
  }
  const res = await send({ op: "import", catalog }, false);
  return res.ok ? { ok: true, data: true } : res;
}
