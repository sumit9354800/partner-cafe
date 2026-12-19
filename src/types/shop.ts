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

export type Product = {
  id: string;
  name: string;
  categoryId: string;
  diet?: Diet;
  description?: string;
  tag?: string;
  image?: SiteImage;
  /** Option groups the customer chooses from (empty for single-price items). */
  options: OptionGroup[];
  variants: Variant[];
  /** Lowest price across variants, for "from ₹…" labels. */
  fromPrice: number;
  /** False for items that can only be bought at the outlet (e.g. "MRP" items). */
  orderable: boolean;
  /** Text shown instead of a price when not orderable. */
  priceNote?: string;
};

export type Category = {
  id: string;
  title: string;
  shortTitle: string;
  blurb?: string;
  image?: SiteImage;
  productIds: string[];
};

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
  phone: string;
  createdAt: string;
  addresses: Address[];
};

/** Stored user record. The password hash never leaves the auth service. */
export type StoredUser = User & {
  passwordHash: string;
  salt: string;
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
  items: OrderItem[];
  totals: OrderTotals;
};

/* --------------------------------- Results ---------------------------------- */

export type Result<T> = { ok: true; data: T } | { ok: false; error: string; field?: string };
