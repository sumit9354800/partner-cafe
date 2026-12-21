import { SEED_CATALOG, slugify } from "@/lib/catalog";
import { sanitize } from "@/lib/validation";
import type { CatalogRecord, CategoryRecord, OptionGroup, Photo, ProductRecord, Result, Variant } from "@/types/shop";

/**
 * Menu CMS operations as pure functions: each takes the current menu and
 * returns the new one. The server runs them (so its checks are the ones that
 * count); the admin screen runs the quick ones too, to update instantly.
 */

const MAX_PRICE = 99_999;
const MAX_OPTION_VALUES = 12;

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
    const raw = String(prices[id] ?? "").trim();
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

export type CategoryInput = Omit<CategoryRecord, "id"> & { id?: string };

/** Every change the admin menu screen can make. */
export type CatalogOp =
  | { op: "saveProduct"; input: ProductInput }
  | { op: "deleteProduct"; id: string }
  | { op: "duplicateProduct"; id: string }
  | { op: "setAvailability"; id: string; available: boolean }
  | { op: "markAllAvailable" }
  | { op: "moveProduct"; id: string; dir: -1 | 1 }
  | { op: "saveCategory"; input: CategoryInput }
  | { op: "deleteCategory"; id: string; moveTo: string }
  | { op: "moveCategory"; id: string; dir: -1 | 1 }
  | { op: "reset" }
  | { op: "import"; catalog: CatalogRecord };

export type OpResult = Result<{ catalog: CatalogRecord; product?: ProductRecord; category?: CategoryRecord }>;

const done = (
  catalog: CatalogRecord,
  extra: { product?: ProductRecord; category?: CategoryRecord } = {},
): OpResult => ({
  ok: true,
  data: { catalog, ...extra },
});

function cleanPhoto(photo: unknown): Photo | undefined | false {
  if (photo == null) return undefined;
  if (typeof photo !== "object") return false;
  const p = photo as Record<string, unknown>;
  if (typeof p.asset === "string") return { asset: p.asset.slice(0, 40) };
  const size = typeof p.width === "number" && typeof p.height === "number" && typeof p.blur === "string";
  if (typeof p.upload === "string" && size && /^[\w-]{1,40}$/.test(p.upload))
    return { upload: p.upload, width: p.width as number, height: p.height as number, blur: p.blur as string };
  if (typeof p.data === "string" && size)
    return { data: p.data, width: p.width as number, height: p.height as number, blur: p.blur as string };
  return false;
}

export function saveProduct(c: CatalogRecord, input: ProductInput): OpResult {
  const name = sanitize(String(input.name ?? ""));
  if (name.length < 2 || name.length > 80)
    return { ok: false, error: "Name should be 2–80 characters.", field: "name" };
  if (!c.categories.some((x) => x.id === input.categoryId))
    return { ok: false, error: "Choose a category.", field: "categoryId" };
  if (input.id && !c.products.some((p) => p.id === input.id))
    return { ok: false, error: "This item was deleted. Please reload the page." };

  const options: OptionGroup[] = (Array.isArray(input.options) ? input.options : [])
    .slice(0, 2)
    .map((g) => ({
      id: slugify(String(g.id ?? "")).slice(0, 30) || "option",
      label: sanitize(String(g.label ?? "")).slice(0, 30) || "Option",
      values: Array.from(
        new Set((Array.isArray(g.values) ? g.values : []).map((v) => sanitize(String(v)).slice(0, 30)).filter(Boolean)),
      ).slice(0, MAX_OPTION_VALUES),
    }))
    .filter((g) => g.values.length > 0);

  const prices = input.prices && typeof input.prices === "object" ? input.prices : {};
  for (const [k, raw] of Object.entries(prices)) {
    const v = String(raw).trim();
    if (v && (!/^\d+$/.test(v) || Number(v) < 1 || Number(v) > MAX_PRICE))
      return {
        ok: false,
        error: `Check the price for “${k}”: use whole rupees between 1 and ${MAX_PRICE}.`,
        field: "prices",
      };
  }
  const variants = buildVariants(options, prices);
  const priceNote = input.priceNote ? sanitize(String(input.priceNote)).slice(0, 60) : undefined;
  if (variants.length === 0 && !priceNote)
    return { ok: false, error: "Enter at least one price (or a note like “At MRP”).", field: "prices" };

  const photo = cleanPhoto(input.photo);
  if (photo === false)
    return { ok: false, error: "That photo couldn't be read. Please pick it again.", field: "photo" };

  const taken = new Set(c.products.filter((p) => p.id !== input.id).map((p) => p.id));
  const id = input.id ?? uniqueId(slugify(`${input.categoryId}-${name}`).slice(0, 100), taken);
  const diet = input.diet === "veg" || input.diet === "non-veg" ? input.diet : undefined;

  const record: ProductRecord = {
    id,
    name,
    categoryId: input.categoryId,
    diet,
    description: input.description ? sanitize(String(input.description)).slice(0, 220) : undefined,
    tag: input.tag ? sanitize(String(input.tag)).slice(0, 40) : undefined,
    badge: input.badge ? sanitize(String(input.badge)).slice(0, 20) : undefined,
    photo,
    options,
    variants,
    available: input.available !== false,
    priceNote: variants.length ? undefined : priceNote,
  };
  const exists = c.products.some((p) => p.id === id);
  return done(
    { ...c, products: exists ? c.products.map((p) => (p.id === id ? record : p)) : [...c.products, record] },
    { product: record },
  );
}

export function saveCategory(c: CatalogRecord, input: CategoryInput): OpResult {
  const title = sanitize(String(input.title ?? ""));
  if (title.length < 2 || title.length > 60)
    return { ok: false, error: "Name should be 2–60 characters.", field: "title" };
  if (input.id && !c.categories.some((x) => x.id === input.id))
    return { ok: false, error: "This category was deleted. Please reload the page." };
  const photo = cleanPhoto(input.photo);
  if (photo === false)
    return { ok: false, error: "That photo couldn't be read. Please pick it again.", field: "photo" };
  const taken = new Set(c.categories.filter((x) => x.id !== input.id).map((x) => x.id));
  const record: CategoryRecord = {
    id: input.id ?? uniqueId(slugify(title).slice(0, 70), taken),
    title,
    shortTitle: sanitize(String(input.shortTitle || title)).slice(0, 24),
    blurb: input.blurb ? sanitize(String(input.blurb)).slice(0, 160) : undefined,
    photo,
  };
  const exists = c.categories.some((x) => x.id === record.id);
  return done(
    {
      ...c,
      categories: exists ? c.categories.map((x) => (x.id === record.id ? record : x)) : [...c.categories, record],
    },
    { category: record },
  );
}

function swap<T>(list: T[], i: number, j: number) {
  const next = [...list];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

/** Applies one admin change to the menu. */
export function applyCatalogOp(c: CatalogRecord, action: CatalogOp): OpResult {
  switch (action.op) {
    case "saveProduct":
      return saveProduct(c, action.input);
    case "deleteProduct":
      return done({ ...c, products: c.products.filter((p) => p.id !== action.id) });
    case "duplicateProduct": {
      const src = c.products.find((p) => p.id === action.id);
      if (!src) return { ok: false, error: "Item not found." };
      const copy: ProductRecord = {
        ...src,
        id: uniqueId(`${src.id}-copy`.slice(0, 110), new Set(c.products.map((p) => p.id))),
        name: `${src.name} (copy)`.slice(0, 80),
      };
      const i = c.products.indexOf(src);
      return done(
        { ...c, products: [...c.products.slice(0, i + 1), copy, ...c.products.slice(i + 1)] },
        { product: copy },
      );
    }
    case "setAvailability":
      return done({
        ...c,
        products: c.products.map((p) => (p.id === action.id ? { ...p, available: Boolean(action.available) } : p)),
      });
    case "markAllAvailable":
      return done({ ...c, products: c.products.map((p) => ({ ...p, available: true })) });
    case "moveProduct": {
      const i = c.products.findIndex((p) => p.id === action.id);
      if (i < 0) return done(c);
      const dir = action.dir === -1 ? -1 : 1;
      let j = i + dir;
      while (j >= 0 && j < c.products.length && c.products[j].categoryId !== c.products[i].categoryId) j += dir;
      if (j < 0 || j >= c.products.length) return done(c);
      return done({ ...c, products: swap(c.products, i, j) });
    }
    case "saveCategory":
      return saveCategory(c, action.input);
    case "deleteCategory": {
      if (action.moveTo !== "delete" && !c.categories.some((x) => x.id === action.moveTo && x.id !== action.id))
        return { ok: false, error: "Choose where to move this category's items." };
      return done({
        ...c,
        categories: c.categories.filter((x) => x.id !== action.id),
        products:
          action.moveTo === "delete"
            ? c.products.filter((p) => p.categoryId !== action.id)
            : c.products.map((p) => (p.categoryId === action.id ? { ...p, categoryId: action.moveTo } : p)),
      });
    }
    case "moveCategory": {
      const i = c.categories.findIndex((x) => x.id === action.id);
      const j = i + (action.dir === -1 ? -1 : 1);
      if (i < 0 || j < 0 || j >= c.categories.length) return done(c);
      return done({ ...c, categories: swap(c.categories, i, j) });
    }
    case "reset":
      return done(SEED_CATALOG);
    case "import":
      return importCatalog(action.catalog);
    default:
      return { ok: false, error: "Unknown menu change." };
  }
}

/** Checks a menu backup file and re-validates every item and category in it. */
export function importCatalog(data: unknown): OpResult {
  const d = data as CatalogRecord | undefined;
  if (d?.version !== 1 || !Array.isArray(d.categories) || !Array.isArray(d.products))
    return { ok: false, error: "This file isn't a Partner's Cafe menu backup." };
  if (d.categories.length > 100 || d.products.length > 1000) return { ok: false, error: "This backup is too large." };
  let out: CatalogRecord = { version: 1, categories: [], products: [] };
  for (const cat of d.categories) {
    const res = saveCategory(out, { ...cat, id: undefined });
    if (!res.ok) return { ok: false, error: `Category “${String(cat?.title)}”: ${res.error}` };
    // keep the original id so items still point at it
    const saved = { ...res.data.category!, id: slugify(String(cat.id)).slice(0, 80) || res.data.category!.id };
    out = { ...out, categories: [...out.categories, saved] };
  }
  for (const p of d.products) {
    const prices = Object.fromEntries((p.variants ?? []).map((v) => [v.id, String(v.price)]));
    const res = saveProduct(out, { ...p, id: undefined, prices });
    if (!res.ok) return { ok: false, error: `Item “${String(p?.name)}”: ${res.error}` };
    const saved = { ...res.data.product!, id: slugify(String(p.id)).slice(0, 120) || res.data.product!.id };
    out = { ...out, products: [...out.products.filter((x) => x.id !== res.data.product!.id), saved] };
  }
  return done(out);
}
