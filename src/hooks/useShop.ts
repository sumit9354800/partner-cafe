"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import type { PersistentStore } from "@/lib/storage";
import { STORE } from "@/config/store";
import { priceLines } from "@/lib/pricing";
import { findProduct, resolveCatalog } from "@/lib/catalog";
import {
  cartStore,
  catalogStore,
  ordersStore,
  prefsStore,
  sessionStore,
  settingsStore,
  usersStore,
} from "@/services/stores";
import { resolveSettings } from "@/lib/settings";
import * as authApi from "@/services/auth";
import { ordersForUser } from "@/services/orders";
import type { FulfilmentMode, User } from "@/types/shop";

export function useStore<T>(store: PersistentStore<T>) {
  return useSyncExternalStore(store.subscribe, store.get, store.getServer);
}

const noopSubscribe = () => () => {};

/** False during server render and hydration, true afterwards. Use it to avoid flashing empty states. */
export function useHydrated() {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

/* ----------------------------------- Auth ----------------------------------- */

export function useAuth() {
  const hydrated = useHydrated();
  const session = useStore(sessionStore);
  const users = useStore(usersStore);

  const user: User | null = useMemo(() => {
    if (!session) return null;
    const u = users.find((x) => x.id === session.userId);
    if (!u) return null;
    return { id: u.id, name: u.name, email: u.email, phone: u.phone, createdAt: u.createdAt, addresses: u.addresses };
  }, [session, users]);

  return {
    /** True once we know whether someone is logged in. */
    ready: hydrated,
    user,
    register: authApi.register,
    login: authApi.login,
    logout: authApi.logout,
    updateProfile: authApi.updateProfile,
    changePassword: authApi.changePassword,
    saveAddress: authApi.saveAddress,
    deleteAddress: authApi.deleteAddress,
  };
}

/* ----------------------------------- Cart ----------------------------------- */

export function lineKey(productId: string, variantId: string) {
  return `${productId}::${variantId}`;
}

/** The live menu (as edited in the admin CMS), ready for the UI. */
export function useCatalog() {
  const record = useStore(catalogStore);
  return useMemo(() => resolveCatalog(record), [record]);
}

export function useCart() {
  const lines = useStore(cartStore);
  const catalog = useStore(catalogStore);
  const items = useMemo(() => priceLines(lines, catalog), [lines, catalog]);
  const itemTotal = useMemo(() => items.reduce((s, i) => s + i.lineTotal, 0), [items]);
  const count = useMemo(() => items.reduce((s, i) => s + i.qty, 0), [items]);

  const add = useCallback((productId: string, variantId: string, qty = 1) => {
    const key = lineKey(productId, variantId);
    cartStore.set((prev) => {
      const existing = prev.find((l) => l.key === key);
      if (existing)
        return prev.map((l) => (l.key === key ? { ...l, qty: Math.min(STORE.maxQtyPerLine, l.qty + qty) } : l));
      return [...prev, { key, productId, variantId, qty: Math.min(STORE.maxQtyPerLine, qty) }];
    });
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    cartStore.set((prev) =>
      qty <= 0
        ? prev.filter((l) => l.key !== key)
        : prev.map((l) => (l.key === key ? { ...l, qty: Math.min(STORE.maxQtyPerLine, qty) } : l)),
    );
  }, []);

  const clear = useCallback(() => cartStore.set([]), []);

  /** Total quantity of a product across all its variants. */
  const qtyOfProduct = useCallback(
    (productId: string) => lines.filter((l) => l.productId === productId).reduce((s, l) => s + l.qty, 0),
    [lines],
  );

  return { lines, items, itemTotal, count, add, setQty, clear, qtyOfProduct };
}

/* ------------------------------- Preferences -------------------------------- */

export function usePrefs() {
  const prefs = useStore(prefsStore);
  const setFulfilment = useCallback((fulfilment: FulfilmentMode) => prefsStore.set((p) => ({ ...p, fulfilment })), []);
  const setOutlet = useCallback((outletId: string) => prefsStore.set((p) => ({ ...p, outletId })), []);
  const markChosen = useCallback(() => prefsStore.set((p) => ({ ...p, chosen: true })), []);
  return { ...prefs, setFulfilment, setOutlet, markChosen };
}

/* ---------------------------------- Orders ---------------------------------- */

export function useMyOrders() {
  const { user } = useAuth();
  const orders = useStore(ordersStore);
  return useMemo(() => (user ? ordersForUser(orders, user.id) : []), [orders, user]);
}

/* ------------------------ Settings & availability --------------------------- */

/** Live shop settings (fees, minimums, open outlets) as set by the cafe. */
export function useSettings() {
  const saved = useStore(settingsStore);
  return useMemo(() => resolveSettings(saved), [saved]);
}

/** Whether a product is in stock (the cafe can mark items sold out). */
export function useAvailability() {
  const catalog = useStore(catalogStore);
  return useCallback((productId: string) => findProduct(catalog, productId)?.available !== false, [catalog]);
}
