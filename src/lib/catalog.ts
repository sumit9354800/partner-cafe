import { MENU } from "@/data/menu";
import { IMAGES } from "@/data/images";
import type { Price, SiteImage } from "@/types";
import type {
  Catalog,
  CatalogRecord,
  CategoryRecord,
  OptionGroup,
  Photo,
  Product,
  ProductRecord,
  Variant,
} from "@/types/shop";

/**
 * The menu catalog.
 *
 * - `SEED_CATALOG` is built from `src/data/menu.ts` and is what a fresh site starts with.
 * - The admin CMS edits a stored copy (see services/stores.ts → catalogStore).
 * - `resolveCatalog()` turns stored records into UI-ready products (photos, "from" prices).
 */

export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/* --------------------------------- Photos ---------------------------------- */

const ASSET_KEY = new Map<SiteImage, string>(Object.entries(IMAGES).map(([k, v]) => [v as SiteImage, k]));

export function assetPhoto(image?: SiteImage): Photo | undefined {
  const key = image && ASSET_KEY.get(image);
  return key ? { asset: key } : undefined;
}

/** Bundled images the CMS offers to pick from. */
export const ASSET_CHOICES = Object.entries(IMAGES)
  .filter(([k]) => !["logo", "menuCard"].includes(k))
  .map(([key, img]) => ({ key, image: img as SiteImage }));

export function resolvePhoto(photo: Photo | undefined, alt: string): SiteImage | undefined {
  if (!photo) return undefined;
  if ("asset" in photo) return (IMAGES as Record<string, SiteImage>)[photo.asset];
  if ("upload" in photo)
    return {
      src: { src: `/api/photos/${photo.upload}`, width: photo.width, height: photo.height, blurDataURL: photo.blur },
      alt,
    };
  return {
    src: { src: photo.data, width: photo.width, height: photo.height, blurDataURL: photo.blur },
    alt,
  };
}

/* ---------------------------------- Seed ----------------------------------- */

const SIZE_GROUP: OptionGroup = { id: "size", label: "Portion", values: ["Half", "Full"] };

function sizeVariants(price: { half: number; full: number }, extra: Record<string, string> = {}): Variant[] {
  const prefix = Object.values(extra).join(" · ");
  const label = (size: string) => (prefix ? `${prefix} · ${size}` : size);
  const id = (size: string) => slugify([...Object.values(extra), size].join("-"));
  return [
    { id: id("half"), label: label("Half"), price: price.half, attrs: { ...extra, size: "Half" } },
    { id: id("full"), label: label("Full"), price: price.full, attrs: { ...extra, size: "Full" } },
  ];
}

function variantsForPrice(price: Price): { variants: Variant[]; options: OptionGroup[]; note?: string } {
  if (typeof price === "number")
    return { variants: [{ id: "regular", label: "Regular", price, attrs: {} }], options: [] };
  if (typeof price === "string")
    return { variants: [], options: [], note: price === "MRP" ? "At MRP · buy at outlet" : price };
  return { variants: sizeVariants(price), options: [SIZE_GROUP] };
}

/** Only use a photo on a product when it genuinely shows that kind of item. */
function seedPhotoFor(sectionId: string, name: string): Photo | undefined {
  if (sectionId === "pizza") return { asset: "food3" };
  if (sectionId === "beverages" && /coffee|frappe/i.test(name)) return { asset: "coldCoffee" };
  return undefined;
}

function buildSeed(): CatalogRecord {
  const products: ProductRecord[] = [];
  const categories: CategoryRecord[] = [];

  for (const section of MENU) {
    if (section.kind === "matrix") {
      const styleGroup: OptionGroup = { id: "style", label: "Style", values: section.styles };
      const single = new Set(section.singlePriceStyles ?? []);
      const styleList = section.styles.filter((s) => !single.has(s));
      for (const row of section.rows) {
        const variants: Variant[] = [];
        row.prices.forEach((price, i) => {
          const style = section.styles[i];
          if (typeof price === "object") variants.push(...sizeVariants(price, { style }));
          else if (typeof price === "number")
            variants.push({
              id: slugify(`${style}-full`),
              label: `${style} · Full`,
              price,
              attrs: { style, size: "Full" },
            });
        });
        products.push({
          id: slugify(`${section.id}-${row.name}`),
          name: `${row.name} ${section.title}`,
          categoryId: section.id,
          diet: row.diet,
          description: `${styleList.join(", ")} or a full platter. Half or full portion.`,
          photo: assetPhoto(section.image),
          options: [styleGroup, SIZE_GROUP],
          variants,
          available: true,
        });
      }
    } else {
      for (const group of section.groups) {
        for (const item of group.items) {
          if (item.hidden) continue;
          const { variants, options, note } = variantsForPrice(item.price);
          products.push({
            id: slugify(`${section.id}-${item.name}`),
            name: item.name,
            categoryId: section.id,
            diet: item.diet,
            tag: group.title ? (item.tag ? `${group.title} · ${item.tag}` : group.title) : item.tag,
            description: options.length ? "Available as a half or full portion." : undefined,
            photo: seedPhotoFor(section.id, item.name),
            options,
            variants,
            available: true,
            priceNote: note,
          });
        }
      }
    }
    categories.push({
      id: section.id,
      title: section.title,
      shortTitle: section.title.split(",")[0],
      blurb: section.blurb,
      photo: assetPhoto(section.image),
    });
  }
  return { version: 1, categories, products };
}

export const SEED_CATALOG: CatalogRecord = buildSeed();

/* -------------------------------- Resolving -------------------------------- */

export function resolveProduct(p: ProductRecord): Product {
  return {
    ...p,
    image: resolvePhoto(p.photo, p.name),
    fromPrice: p.variants.length ? Math.min(...p.variants.map((v) => v.price)) : 0,
    orderable: p.variants.length > 0,
  };
}

export function resolveCatalog(record: CatalogRecord): Catalog {
  const ids = new Set(record.categories.map((c) => c.id));
  return {
    categories: record.categories.map((c) => ({ ...c, image: resolvePhoto(c.photo, c.title) })),
    products: record.products.filter((p) => ids.has(p.categoryId)).map(resolveProduct),
  };
}

/* --------------------------------- Lookups --------------------------------- */

export function findProduct(catalog: { products: ProductRecord[] }, id: string) {
  return catalog.products.find((p) => p.id === id);
}

export function findVariant(catalog: { products: ProductRecord[] }, productId: string, variantId: string) {
  return findProduct(catalog, productId)?.variants.find((v) => v.id === variantId);
}

/** True when the customer has to pick options before adding to cart. */
export function needsCustomisation(product: ProductRecord) {
  return product.variants.length > 1;
}

/** Can be added to the cart right now. */
export function isBuyable(product: Product) {
  return product.orderable && product.available;
}
