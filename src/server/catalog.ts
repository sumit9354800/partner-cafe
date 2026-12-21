import "server-only";
import type { PoolConnection } from "mysql2/promise";
import { run, select, selectOne, transaction } from "@/server/db";
import { newId } from "@/server/crypto";
import { HttpError } from "@/server/http";
import { SEED_CATALOG } from "@/lib/catalog";
import { applyCatalogOp, type CatalogOp } from "@/lib/catalog-ops";
import type { CatalogRecord, CategoryRecord, Photo, ProductRecord } from "@/types/shop";

type CategoryRow = {
  id: string;
  position: number;
  title: string;
  short_title: string;
  blurb: string | null;
  photo: string | null;
};
type ProductRow = {
  id: string;
  category_id: string;
  position: number;
  name: string;
  diet: string | null;
  available: number;
  data: string;
};

/** Everything about a product except the columns stored separately. */
type ProductData = Omit<ProductRecord, "id" | "categoryId" | "name" | "diet" | "available">;

const parse = <T>(json: string | null): T | undefined => {
  if (!json) return undefined;
  try {
    return JSON.parse(json) as T;
  } catch {
    return undefined;
  }
};

/* Short in-memory cache so busy pages don't hit the database every time. */
const g = globalThis as unknown as { __pcCatalog?: { at: number; value: CatalogRecord } };

async function readCatalog(conn?: PoolConnection): Promise<CatalogRecord> {
  const cats = await select<CategoryRow>("SELECT * FROM menu_categories ORDER BY position", [], conn);
  const prods = await select<ProductRow>("SELECT * FROM menu_products ORDER BY position", [], conn);
  return {
    version: 1,
    categories: cats.map((r): CategoryRecord => ({
      id: r.id,
      title: r.title,
      shortTitle: r.short_title,
      blurb: r.blurb ?? undefined,
      photo: parse<Photo>(r.photo),
    })),
    products: prods.map((r): ProductRecord => {
      const d = parse<ProductData>(r.data) ?? { options: [], variants: [] };
      return {
        ...d,
        id: r.id,
        categoryId: r.category_id,
        name: r.name,
        diet: r.diet === "veg" || r.diet === "non-veg" ? r.diet : undefined,
        available: r.available === 1,
        options: d.options ?? [],
        variants: d.variants ?? [],
      };
    }),
  };
}

/** Stores any freshly uploaded photo and returns a reference to it instead. */
async function storePhoto(photo: Photo | undefined, conn: PoolConnection): Promise<Photo | undefined> {
  if (!photo || !("data" in photo)) return photo;
  const m = /^data:(image\/(?:webp|jpeg|png));base64,([A-Za-z0-9+/=]+)$/.exec(photo.data);
  if (!m) throw new HttpError(400, "Photos must be JPG, PNG or WebP.", "photo");
  const bytes = Buffer.from(m[2], "base64");
  if (bytes.length > 1_500_000) throw new HttpError(413, "That photo is too large (max 1.5 MB).", "photo");
  const magic = bytes.subarray(0, 12).toString("latin1");
  const looksRight =
    (m[1] === "image/png" && magic.startsWith("\x89PNG")) ||
    (m[1] === "image/jpeg" && magic.startsWith("\xff\xd8")) ||
    (m[1] === "image/webp" && magic.startsWith("RIFF") && magic.slice(8, 12) === "WEBP");
  if (!looksRight) throw new HttpError(400, "That file isn't a valid image.", "photo");
  const width = Math.max(1, Math.min(4000, Math.round(photo.width)));
  const height = Math.max(1, Math.min(4000, Math.round(photo.height)));
  const blur = /^data:image\/[a-z]+;base64,[A-Za-z0-9+/=]{1,3000}$/.test(photo.blur) ? photo.blur : "";
  const id = newId("ph_");
  await run(
    "INSERT INTO photos (id, mime, bytes, width, height, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    [id, m[1], bytes, width, height, new Date()],
    conn,
  );
  return { upload: id, width, height, blur };
}

async function writeCatalog(c: CatalogRecord, conn: PoolConnection): Promise<CatalogRecord> {
  const categories: CategoryRecord[] = [];
  for (const cat of c.categories) categories.push({ ...cat, photo: await storePhoto(cat.photo, conn) });
  const products: ProductRecord[] = [];
  for (const p of c.products) products.push({ ...p, photo: await storePhoto(p.photo, conn) });

  await run("DELETE FROM menu_products", [], conn);
  await run("DELETE FROM menu_categories", [], conn);
  if (categories.length)
    await run(
      "INSERT INTO menu_categories (id, position, title, short_title, blurb, photo) VALUES ?",
      [
        categories.map((x, i) => [
          x.id,
          i,
          x.title,
          x.shortTitle,
          x.blurb ?? null,
          x.photo ? JSON.stringify(x.photo) : null,
        ]),
      ],
      conn,
    );
  if (products.length)
    await run(
      "INSERT INTO menu_products (id, category_id, position, name, diet, available, data) VALUES ?",
      [
        products.map((p, i) => {
          const { id, categoryId, name, diet, available, ...data } = p;
          return [id, categoryId, i, name, diet ?? null, available ? 1 : 0, JSON.stringify(data)];
        }),
      ],
      conn,
    );

  // Remove uploaded photos no longer used anywhere (older than a day, in case a save is in progress elsewhere)
  const used = [...categories, ...products].flatMap((x) => (x.photo && "upload" in x.photo ? [x.photo.upload] : []));
  await run(
    `DELETE FROM photos WHERE created_at < ? ${used.length ? "AND id NOT IN (?)" : ""}`,
    used.length ? [new Date(Date.now() - 86_400_000), used] : [new Date(Date.now() - 86_400_000)],
    conn,
  );
  return { version: 1, categories, products };
}

/** The live menu. On a brand-new database it starts as the printed menu card. */
export async function getCatalog(): Promise<CatalogRecord> {
  const cached = g.__pcCatalog;
  if (cached && Date.now() - cached.at < 5000) return cached.value;
  const seeded = await selectOne("SELECT name FROM settings WHERE name = 'catalog_seeded'");
  if (!seeded) {
    await transaction(async (conn) => {
      await run("INSERT IGNORE INTO settings (name, value) VALUES ('catalog_lock', '')", [], conn);
      await select("SELECT value FROM settings WHERE name = 'catalog_lock' FOR UPDATE", [], conn);
      const again = await selectOne("SELECT name FROM settings WHERE name = 'catalog_seeded'", [], conn);
      if (again) return;
      await writeCatalog(SEED_CATALOG, conn);
      await run("INSERT INTO settings (name, value) VALUES ('catalog_seeded', '1')", [], conn);
    });
  }
  const value = await readCatalog();
  g.__pcCatalog = { at: Date.now(), value };
  return value;
}

/** Applies one admin change. Changes are queued one at a time so two admins can't overwrite each other. */
export async function changeCatalog(action: CatalogOp) {
  await getCatalog(); // make sure the menu is seeded first
  const out = await transaction(async (conn) => {
    await run("INSERT IGNORE INTO settings (name, value) VALUES ('catalog_lock', '')", [], conn);
    await select("SELECT value FROM settings WHERE name = 'catalog_lock' FOR UPDATE", [], conn);
    const current = await readCatalog(conn);
    const res = applyCatalogOp(current, action);
    if (!res.ok) throw new HttpError(400, res.error, res.field);
    const saved = await writeCatalog(res.data.catalog, conn);
    const product = res.data.product && saved.products.find((p) => p.id === res.data.product!.id);
    const category = res.data.category && saved.categories.find((x) => x.id === res.data.category!.id);
    return { catalog: saved, product, category };
  });
  g.__pcCatalog = { at: Date.now(), value: out.catalog };
  return out;
}

export async function getPhoto(id: string) {
  return selectOne<{ mime: string; bytes: Buffer }>("SELECT mime, bytes FROM photos WHERE id = ?", [id]);
}
