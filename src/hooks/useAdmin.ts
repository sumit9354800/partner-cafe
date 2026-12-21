"use client";

import { useMemo } from "react";
import { adminCustomersStore, adminMeStore, adminOrdersStore } from "@/services/stores";
import { useStore } from "@/hooks/useShop";

export function useAdmin() {
  const me = useStore(adminMeStore);
  return {
    ready: me.loaded,
    admin: me.data.admin,
    hasOwner: me.data.hasOwner,
    setupKeyConfigured: me.data.setupKeyConfigured,
    emailConfigured: me.data.emailConfigured,
    /** Set when the server couldn't be reached (e.g. database not connected). */
    error: me.error,
  };
}

/** Every order (latest 500), newest first. Kept up to date every few seconds. */
export function useAllOrders() {
  const orders = useStore(adminOrdersStore).data;
  return useMemo(() => [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [orders]);
}

export function useAllOrdersLoaded() {
  return useStore(adminOrdersStore).loaded;
}

export function useCustomers() {
  return useStore(adminCustomersStore).data;
}
