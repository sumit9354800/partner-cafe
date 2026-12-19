import { MENU } from "@/data/menu";
import { IMAGES } from "@/data/images";
import type { Price } from "@/types";
import type { Category, OptionGroup, Product, Variant } from "@/types/shop";

/**
 * Builds the online-ordering catalog from the menu data in `src/data/menu.ts`,
 * so prices are edited in one place only.
 */

export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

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
  if (typeof price === "number") {
    return { variants: [{ id: "regular", label: "Regular", price, attrs: {} }], options: [] };
  }
  if (typeof price === "string") {
    return { variants: [], options: [], note: price === "MRP" ? "At MRP · buy at outlet" : price };
  }
  return { variants: sizeVariants(price), options: [SIZE_GROUP] };
}

/**
 * Only use a photo on a product when it genuinely shows that kind of item
 * (a pizza photo on pizzas, the cold-coffee photo on coffees).
 */
function photoFor(sectionId: string, name: string) {
  if (sectionId === "pizza") return IMAGES.food3;
  if (sectionId === "beverages" && /coffee|frappe/i.test(name)) return IMAGES.coldCoffee;
  return undefined;
}

function buildCatalog() {
  const products: Product[] = [];
  const categories: Category[] = [];

  for (const section of MENU) {
    const productIds: string[] = [];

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
        const id = slugify(`${section.id}-${row.name}`);
        const name = `${row.name} ${section.title}`;
        products.push({
          id,
          name,
          categoryId: section.id,
          diet: row.diet,
          description: `${styleList.join(", ")} or a full platter. Half or full portion.`,
          image: section.image,
          options: [styleGroup, SIZE_GROUP],
          variants,
          fromPrice: Math.min(...variants.map((v) => v.price)),
          orderable: variants.length > 0,
        });
        productIds.push(id);
      }
    } else {
      for (const group of section.groups) {
        for (const item of group.items) {
          if (item.hidden) continue;
          const { variants, options, note } = variantsForPrice(item.price);
          const id = slugify(`${section.id}-${item.name}`);
          products.push({
            id,
            name: item.name,
            categoryId: section.id,
            diet: item.diet,
            tag: group.title ? (item.tag ? `${group.title} · ${item.tag}` : group.title) : item.tag,
            description: options.length ? "Available as a half or full portion." : undefined,
            image: photoFor(section.id, item.name),
            options,
            variants,
            fromPrice: variants.length ? Math.min(...variants.map((v) => v.price)) : 0,
            orderable: variants.length > 0,
            priceNote: note,
          });
          productIds.push(id);
        }
      }
    }

    categories.push({
      id: section.id,
      title: section.title,
      shortTitle: section.title.split(",")[0],
      blurb: section.blurb,
      image: section.image,
      productIds,
    });
  }

  return { products, categories };
}

const CATALOG = buildCatalog();

export const PRODUCTS: Product[] = CATALOG.products;
export const CATEGORIES: Category[] = CATALOG.categories;

const PRODUCT_INDEX = new Map(PRODUCTS.map((p) => [p.id, p]));

export function getProduct(id: string) {
  return PRODUCT_INDEX.get(id);
}

export function getVariant(productId: string, variantId: string) {
  return getProduct(productId)?.variants.find((v) => v.id === variantId);
}

export function productsInCategory(categoryId: string) {
  return PRODUCTS.filter((p) => p.categoryId === categoryId);
}

/** True when the customer has to pick options before adding to cart. */
export function needsCustomisation(product: Product) {
  return product.variants.length > 1;
}

export function searchProducts(query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return PRODUCTS;
  return PRODUCTS.filter((p) =>
    [p.name, p.tag, p.description, ...p.options.flatMap((o) => o.values)]
      .filter(Boolean)
      .some((t) => t!.toLowerCase().includes(q)),
  );
}
