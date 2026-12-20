import type { StaticImageData } from "next/image";

export type NavItem = {
  label: string;
  href: string;
};



export type ExternalLink = {
  label: string;
  href: string;
  description?: string;
};

export type Diet = "veg" | "non-veg";

/** A half / full price pair, or a single price. */
export type Price = number | string | { half: number; full: number };

export type MenuItem = {
  name: string;
  diet?: Diet;
  price: Price;
  /** Optional sub-label such as "Hot Beverage". */
  tag?: string;
  /**
   * Set to true when the item could not be read clearly from the menu card.
   * Hidden items are not rendered until the owner confirms them.
   */
  hidden?: boolean;
};

export type MenuGroup = {
  title?: string;
  items: MenuItem[];
};

/** A list-style menu section (pizza, rolls, beverages...). */
export type MenuListSection = {
  kind: "list";
  id: string;
  title: string;
  subtitle?: string;
  blurb?: string;
  note?: string;
  image?: SiteImage;
  groups: MenuGroup[];
};

/** A matrix-style section where each filling comes in several preparations. */
export type MenuMatrixSection = {
  kind: "matrix";
  id: string;
  title: string;
  subtitle?: string;
  blurb?: string;
  note?: string;
  image?: SiteImage;
  /** Column headers, e.g. "Steam", "Fried"... */
  styles: string[];
  /** Index of a column that only has a single (full) price, e.g. Platter. */
  singlePriceStyles?: string[];
  rows: Array<{
    name: string;
    diet: Diet;
    prices: Price[];
  }>;
};

export type MenuSection = MenuListSection | MenuMatrixSection;

export type SiteImage = {
  src: StaticImageData;
  alt: string;
  /** CSS object-position for crops, e.g. "50% 70%". */
  position?: string;
  /** Short caption without invented dish names. */
  caption?: string;
};

export type GalleryCategory = "food" | "drinks" | "cafe";

export type GalleryImage = SiteImage & { category: GalleryCategory };
