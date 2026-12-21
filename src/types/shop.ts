import type { Diet, SiteImage } from "@/types";

/* ---------------------------------- Catalog --------------------------------- */

/** One orderable combination of a product, e.g. "Kurkure · Half". */
export type Variant = {
  id: string;
  label: string;
  price: number;
  /** Option values that make up this variant, keyed by option group id. */
  attrs: Record<string, string>;
};

export type OptionGroup = {
  id: string;
  label: string;
  values: string[];
};

/** A photo: either one of the site's bundled images (by key) or an uploaded one. */
export type Photo =
  | { asset: string }
  | {
      /** Uploaded photo saved on the server, served from /api/photos/<upload> */
      upload: string;
      width: number;
      height: number;
      /** Tiny blurred preview as a data: URL */
      blur: string;
    }
  | {
      /** Freshly picked photo (compressed data: URL) — the server turns it into an upload when saved */
      data: string;
      width: number;
      height: number;
      /** Tiny blurred preview as a data: URL */
      blur: string;
    };

/** A menu item exactly as stored (and edited in the admin CMS). */
export type ProductRecord = {
  id: string;
  name: string;
  categoryId: string;
  diet?: Diet;
  description?: string;
  /** Small grey label, e.g. "Shakes · Special". */
  tag?: string;
  /** Coral badge, e.g. "Bestseller", "Spicy", "New". */
  badge?: string;
  photo?: Photo;
  /** Option groups the customer chooses from (empty for single-price items). */
  options: OptionGroup[];
  variants: Variant[];
  /** False when the cafe marks it sold out. */
  available: boolean;
  /** Shown instead of a price for items sold only at the outlet (e.g. "At MRP"). */
  priceNote?: string;
};

export type CategoryRecord = {
  id: string;
  title: string;
  shortTitle: string;
  blurb?: string;
  photo?: Photo;
};

export type CatalogRecord = {
  version: 1;
  categories: CategoryRecord[];
  products: ProductRecord[];
};

/** A product ready for the UI: photo resolved and prices summarised. */
export type Product = ProductRecord & {
  image?: SiteImage;
  /** Lowest price across variants, for "from ₹…" labels. */
  fromPrice: number;
  /** False for items that can only be bought at the outlet. */
  orderable: boolean;
};

export type Category = CategoryRecord & { image?: SiteImage };

export type Catalog = { categories: Category[]; products: Product[] };

/* ----------------------------------- Cart ----------------------------------- */

export type CartLine = {
  /** productId::variantId */
  key: string;
  productId: string;
  variantId: string;
  qty: number;
};

export type FulfilmentMode = "delivery" | "pickup";

/* ---------------------------------- Account --------------------------------- */

export type Address = {
  id: string;
  label: "Home" | "Work" | "Other";
  name: string;
  phone: string;
  line1: string;
  line2: string;
  landmark?: string;
  city: string;
  pincode: string;
};

export type User = {
  id: string;
  name: string;
  email: string;
  /** Empty for people who signed up with Google and haven't added one yet. */
  phone: string;
  createdAt: string;
  addresses: Address[];
  /** False for Google-only accounts (they can set a password from My account). */
  hasPassword: boolean;
  /** Signed in with Google at least once. */
  google: boolean;
  avatarUrl?: string;
};

/* ---------------------------------- Orders ---------------------------------- */

export type OrderStatus =
  "placed" | "confirmed" | "preparing" | "ready" | "out-for-delivery" | "delivered" | "picked-up" | "cancelled";

export type PaymentMethod = "cod" | "pay-at-outlet";

export type OrderItem = {
  productId: string;
  variantId: string;
  name: string;
  variantLabel: string;
  diet?: Diet;
  unitPrice: number;
  qty: number;
  lineTotal: number;
};

export type OrderTotals = {
  itemTotal: number;
  /** Coupon discount in ₹ (missing on older orders = 0). */
  discount?: number;
  /** null = not configured yet; confirmed by the cafe. */
  deliveryFee: number | null;
  packagingFee: number | null;
  grandTotal: number;
};

export type Order = {
  id: string;
  userId: string;
  createdAt: string;
  status: OrderStatus;
  statusHistory: Array<{ status: OrderStatus; at: string; note?: string }>;
  fulfilment: FulfilmentMode;
  outletId: string;
  address?: Address;
  contact: { name: string; phone: string; email: string };
  instructions?: string;
  paymentMethod: PaymentMethod;
  coupon?: { code: string; discount: number };
  items: OrderItem[];
  totals: OrderTotals;
};

/* ------------------------------- Shop snapshot ------------------------------ */

/** Everything the public site needs from the server in one piece. */
export type ShopData = {
  catalog: CatalogRecord;
  settings: Partial<ShopSettings>;
  offers: Coupon[];
  features: { google: boolean; email: boolean };
};

/* --------------------------------- Results ---------------------------------- */

export type Result<T> = { ok: true; data: T } | { ok: false; error: string; field?: string };

/* ---------------------------------- Admin ----------------------------------- */

export type AdminAccount = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
};

export type ShopSettings = {
  deliveryFee: number | null;
  freeDeliveryAbove: number | null;
  packagingFee: number | null;
  minOrderForDelivery: number | null;
  /** Outlet id → accepting online orders right now. */
  outletsOpen: Record<string, boolean>;
};

export type Coupon = {
  id: string;
  /** Upper-case code the customer types, e.g. MOMO50 */
  code: string;
  description: string;
  type: "flat" | "percent";
  /** ₹ for flat, % for percent */
  value: number;
  /** Cap for percent coupons, in ₹ */
  maxDiscount: number | null;
  minOrder: number | null;
  /** ISO date (end of day) after which it stops working */
  expiresOn: string | null;
  oncePerCustomer: boolean;
  active: boolean;
  createdAt: string;
};
