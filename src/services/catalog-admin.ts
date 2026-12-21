import { SEED_CATALOG, slugify } from "@/lib/catalog";
import { sanitize } from "@/lib/validation";
import { catalogStore } from "@/services/stores";
import type { CatalogRecord, CategoryRecord, OptionGroup, ProductRecord, Result, Variant } from "@/types/shop";

/**
 * Menu CMS actions (browser demo). Each function validates its input and
 * writes the whole catalog back, like a small API would.
 */

const MAX_PRICE = 99_999;

function uniqueId(base: string, taken: Set<string>) {
  let id = base || "item";
  let n = 2;
  while (taken.has(id)) id = `${base}-${n++}`;
  return id;
}

/** Builds every variant for the chosen options. `prices` is keyed by the variant id. */
export function buildVariants(options: OptionGroup[], prices: Record<string, string>): Variant[] {
  const combos: Array<Record<string, string>> = options.reduce<Array<Record<string, string>>>(
    (acc, g) => acc.flatMap((c) => g.values.map((v) => ({ ...c, [g.id]: v }))),
    [{}],
  );
  const out: Variant[] = [];
  for (const attrs of combos) {
    const values = options.map((g) => attrs[g.id]);
    const id = values.length ? slugify(values.join("-")) : "regular";
    const raw = (prices[id] ?? "").trim();
    if (raw === "") continue; // blank = this combination isn't sold
    out.push({ id, label: values.length ? values.join(" · ") : "Regular", price: Number(raw), attrs });
  }
  return out;
}

export function variantKey(options: OptionGroup[], attrs: Record<string, string>) {
  const values = options.map((g) => attrs[g.id]);
  return values.length ? slugify(values.join("-")) : "regular";
}

export type ProductInput = Omit<ProductRecord, "id" | "variants"> & {
  id?: string;
  prices: Record<string, string>;
};

export function saveProduct(input: ProductInput): Result<ProductRecord> {
  const catalog = catalogStore.get();
  const name = sanitize(input.name);
  if (name.length < 2 || name.length > 80)
    return { ok: false, error: "Name should be 2–80 characters.", field: "name" };
  if (!catalog.categories.some((c) => c.id === input.categoryId))
    return { ok: false, error: "Choose a category.", field: "categoryId" };

  const options: OptionGroup[] = input.options
    .map((g) => ({
      id: g.id,
      label: sanitize(g.label) || "Option",
      values: Array.from(new Set(g.values.map((v) => sanitize(v)).filter(Boolean))),
    }))
    .filter((g) => g.values.length > 0);

  for (const [k, raw] of Object.entries(input.prices)) {
    const v = raw.trim();
    if (v && (!/^\d+$/.test(v) || Number(v) < 1 || Number(v) > MAX_PRICE))
      return {
        ok: false,
        error: `Check the price for “${k}”: use whole rupees between 1 and ${MAX_PRICE}.`,
        field: "prices",
      };
  }
  const variants = buildVariants(options, input.prices);
  const priceNote = input.priceNote ? sanitize(input.priceNote).slice(0, 60) : undefined;
  if (variants.length === 0 && !priceNote)
    return { ok: false, error: "Enter at least one price (or a note like “At MRP”).", field: "prices" };

  const taken = new Set(catalog.products.filter((p) => p.id !== input.id).map((p) => p.id));
  const id = input.id ?? uniqueId(slugify(`${input.categoryId}-${name}`), taken);

  const record: ProductRecord = {
    id,
    name,
    categoryId: input.categoryId,
    diet: input.diet,
    description: input.description ? sanitize(input.description).slice(0, 220) : undefined,
    tag: input.tag ? sanitize(input.tag).slice(0, 40) : undefined,
    badge: input.badge ? sanitize(input.badge).slice(0, 20) : undefined,
    photo: input.photo,
    options,
    variants,
    available: input.available,
    priceNote: variants.length ? undefined : priceNote,
  };

  try {
    catalogStore.set((c) => {
      const exists = c.products.some((p) => p.id === id);
      return {
        ...c,
        products: exists ? c.products.map((p) => (p.id === id ? record : p)) : [...c.products, record],
      };
    });
  } catch {
    return { ok: false, error: "Couldn't save — the browser storage may be full. Try a smaller photo." };
  }
  return { ok: true, data: record };
}

export function deleteProduct(id: string) {
  catalogStore.set((c) => ({ ...c, products: c.products.filter((p) => p.id !== id) }));
}

export function duplicateProduct(id: string): ProductRecord | undefined {
  const c = catalogStore.get();
  const src = c.products.find((p) => p.id === id);
  if (!src) return;
  const taken = new Set(c.products.map((p) => p.id));
  const copy: ProductRecord = { ...src, id: uniqueId(`${src.id}-copy`, taken), name: `${src.name} (copy)` };
  const i = c.products.findIndex((p) => p.id === id);
  catalogStore.set({ ...c, products: [...c.products.slice(0, i + 1), copy, ...c.products.slice(i + 1)] });
  return copy;
}

export function setAvailability(id: string, available: boolean) {
  catalogStore.set((c) => ({ ...c, products: c.products.map((p) => (p.id === id ? { ...p, available } : p)) }));
}

export function markAllAvailable() {
  catalogStore.set((c) => ({ ...c, products: c.products.map((p) => ({ ...p, available: true })) }));
}

/** Move a product up or down within its category. */
export function moveProduct(id: string, dir: -1 | 1) {
  catalogStore.set((c) => {
    const list = [...c.products];
    const i = list.findIndex((p) => p.id === id);
    if (i < 0) return c;
    let j = i + dir;
    while (j >= 0 && j < list.length && list[j].categoryId !== list[i].categoryId) j += dir;
    if (j < 0 || j >= list.length) return c;
    [list[i], list[j]] = [list[j], list[i]];
    return { ...c, products: list };
  });
}

/* -------------------------------- Categories ------------------------------- */

export function saveCategory(input: Omit<CategoryRecord, "id"> & { id?: string }): Result<CategoryRecord> {
  const c = catalogStore.get();
  const title = sanitize(input.title);
  if (title.length < 2 || title.length > 60)
    return { ok: false, error: "Name should be 2–60 characters.", field: "title" };
  const taken = new Set(c.categories.filter((x) => x.id !== input.id).map((x) => x.id));
  const record: CategoryRecord = {
    id: input.id ?? uniqueId(slugify(title), taken),
    title,
    shortTitle: sanitize(input.shortTitle || title).slice(0, 24),
    blurb: input.blurb ? sanitize(input.blurb).slice(0, 160) : undefined,
    photo: input.photo,
  };
  try {
    catalogStore.set((cat) => {
      const exists = cat.categories.some((x) => x.id === record.id);
      return {
        ...cat,
        categories: exists ? cat.categories.map((x) => (x.id === record.id ? record : x)) : [...cat.categories, record],
      };
    });
  } catch {
    return { ok: false, error: "Couldn't save — the browser storage may be full. Try a smaller photo." };
  }
  return { ok: true, data: record };
}

/** Deletes a category. Its items are moved to `moveTo`, or deleted when moveTo is "delete". */
export function deleteCategory(id: string, moveTo: string | "delete") {
  catalogStore.set((c) => ({
    ...c,
    categories: c.categories.filter((x) => x.id !== id),
    products:
      moveTo === "delete"
        ? c.products.filter((p) => p.categoryId !== id)
        : c.products.map((p) => (p.categoryId === id ? { ...p, categoryId: moveTo } : p)),
  }));
}

export function moveCategory(id: string, dir: -1 | 1) {
  catalogStore.set((c) => {
    const list = [...c.categories];
    const i = list.findIndex((x) => x.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= list.length) return c;
    [list[i], list[j]] = [list[j], list[i]];
    return { ...c, categories: list };
  });
}

/* --------------------------------- Backup ---------------------------------- */

export function resetCatalog() {
  catalogStore.set(SEED_CATALOG);
}

export function exportCatalog(): string {
  return JSON.stringify(catalogStore.get(), null, 2);
}

export function importCatalog(json: string): Result<true> {
  try {
    const data = JSON.parse(json) as CatalogRecord;
    if (data?.version !== 1 || !Array.isArray(data.categories) || !Array.isArray(data.products))
      return { ok: false, error: "This file isn't a Partner's Cafe menu backup." };
    catalogStore.set(data);
    return { ok: true, data: true };
  } catch {
    return { ok: false, error: "Couldn't read that file." };
  }
}
