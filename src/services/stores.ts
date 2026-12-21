import { createPersistentStore } from "@/lib/storage";
import { LOCATIONS } from "@/lib/constants";
import { SEED_CATALOG } from "@/lib/catalog";
import type {
  AdminAccount,
  CartLine,
  FulfilmentMode,
  CatalogRecord,
  Coupon,
  Order,
  ShopSettings,
  StoredUser,
} from "@/types/shop";

/**
 * Browser-side "database" for the demo. When a backend is connected, the
 * services in this folder switch to API calls and these stores keep only the
 * cart and preferences.
 */
export const usersStore = createPersistentStore<StoredUser[]>("users", []);
export const sessionStore = createPersistentStore<{ userId: string } | null>("session", null);
export const ordersStore = createPersistentStore<Order[]>("orders", []);
export const cartStore = createPersistentStore<CartLine[]>("cart", []);
export const prefsStore = createPersistentStore<{
  fulfilment: FulfilmentMode;
  outletId: string;
  /** True once the visitor has picked a service in the "Select service" sheet. */
  chosen?: boolean;
}>("prefs", {
  fulfilment: "delivery",
  outletId: LOCATIONS[0].id,
});

/* ------------------------------- Admin (demo) ------------------------------- */
export const adminsStore = createPersistentStore<AdminAccount[]>("admins", []);
export const adminSessionStore = createPersistentStore<{ adminId: string } | null>("admin-session", null);
/** The menu, as edited in the admin CMS. Starts from src/data/menu.ts. */
export const catalogStore = createPersistentStore<CatalogRecord>("catalog", SEED_CATALOG);
/** Fees, minimums and which outlets are accepting orders. null = use src/config/store.ts. */
export const settingsStore = createPersistentStore<Partial<ShopSettings>>("settings", {});
/** Offer / coupon codes created in the admin panel. */
export const couponsStore = createPersistentStore<Coupon[]>("coupons", []);
