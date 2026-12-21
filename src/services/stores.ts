import { createPersistentStore, createRemoteStore, deriveStore } from "@/lib/storage";
import { LOCATIONS } from "@/lib/constants";
import { SEED_CATALOG } from "@/lib/catalog";
import { api } from "@/services/api";
import type {
  AdminAccount,
  CartLine,
  CatalogRecord,
  Coupon,
  FulfilmentMode,
  Order,
  ShopSettings,
  User,
} from "@/types/shop";

/* ------------------------- Kept in this browser only ------------------------ */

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

// Accounts, orders and the menu used to be kept in the browser during the demo. Clear those leftovers.
if (typeof window !== "undefined") {
  try {
    for (const k of ["users", "session", "orders", "admins", "admin-session", "catalog", "settings", "coupons"])
      window.localStorage.removeItem(`pc:${k}`);
  } catch {
    // storage blocked: nothing to clean
  }
}

/* --------------------------- From the server (API) -------------------------- */

export type ShopData = {
  catalog: CatalogRecord;
  settings: Partial<ShopSettings>;
  offers: Coupon[];
  features: { google: boolean; email: boolean };
};

/** Menu, fees, offers. Until the server answers, the printed menu card is shown. */
export const shopStore = createRemoteStore<ShopData>({
  initial: { catalog: SEED_CATALOG, settings: {}, offers: [], features: { google: false, email: false } },
  load: () => api<ShopData>("GET", "/api/shop"),
  pollMs: 60_000,
});
export const catalogStore = deriveStore(shopStore, (s) => s.data.catalog);
export const settingsStore = deriveStore(shopStore, (s) => s.data.settings);
/** Offers anyone can use right now. */
export const couponsStore = deriveStore(shopStore, (s) => s.data.offers);

/** The logged-in customer (null when logged out). */
export const meStore = createRemoteStore<User | null>({
  initial: null,
  load: () => api<User | null>("GET", "/api/auth/me"),
});

/** The customer's own orders. Refreshes often so status changes show up. */
export const myOrdersStore = createRemoteStore<Order[]>({
  initial: [],
  load: async () => {
    if (!meStore.get().loaded) await meStore.refresh();
    return meStore.get().data ? api<Order[]>("GET", "/api/orders") : { ok: true, data: [] };
  },
  pollMs: 10_000,
});

/* ----------------------------------- Admin ---------------------------------- */

export type AdminMe = {
  admin: AdminAccount | null;
  hasOwner: boolean;
  setupKeyConfigured: boolean;
  emailConfigured: boolean;
};

export const adminMeStore = createRemoteStore<AdminMe>({
  initial: { admin: null, hasOwner: true, setupKeyConfigured: true, emailConfigured: false },
  load: () => api<AdminMe>("GET", "/api/admin/me"),
});

let ordersSince: string | null = null;
/** Every order (latest 500). Checks for changes every 5 seconds, even in a background tab, for the new-order alarm. */
export const adminOrdersStore = createRemoteStore<Order[]>({
  initial: [],
  pollMs: 5_000,
  pollHidden: true,
  load: async (prev) => {
    if (!adminMeStore.get().loaded) await adminMeStore.refresh();
    if (!adminMeStore.get().data.admin) {
      ordersSince = null;
      return { ok: true, data: [] };
    }
    const res = await api<{ orders: Order[]; now: string; full: boolean }>(
      "GET",
      `/api/admin/orders${ordersSince ? `?since=${encodeURIComponent(ordersSince)}` : ""}`,
    );
    if (!res.ok) {
      if (res.status === 401) ordersSince = null;
      return res;
    }
    ordersSince = res.data.now;
    if (res.data.full) return { ok: true, data: res.data.orders };
    if (res.data.orders.length === 0) return { ok: true, data: prev };
    const changed = new Map(res.data.orders.map((o) => [o.id, o]));
    const merged = [
      ...res.data.orders.filter((o) => !prev.some((p) => p.id === o.id)),
      ...prev.map((o) => changed.get(o.id) ?? o),
    ];
    merged.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return { ok: true, data: merged };
  },
});

export function resetAdminOrders() {
  ordersSince = null;
  adminOrdersStore.reset();
}

export const adminCustomersStore = createRemoteStore<User[]>({
  initial: [],
  load: () => api<User[]>("GET", "/api/admin/customers"),
  pollMs: 60_000,
});

/** All offers, including switched-off and expired ones. */
export const adminCouponsStore = createRemoteStore<Coupon[]>({
  initial: [],
  load: () => api<Coupon[]>("GET", "/api/admin/coupons"),
});
