import { createPersistentStore } from "@/lib/storage";
import { LOCATIONS } from "@/lib/constants";
import type { CartLine, FulfilmentMode, Order, StoredUser } from "@/types/shop";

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
