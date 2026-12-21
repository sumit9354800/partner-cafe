"use client";

import { useMemo } from "react";
import { adminFromStores } from "@/services/admin";
import { adminSessionStore, adminsStore, ordersStore, usersStore } from "@/services/stores";
import { useHydrated, useStore } from "@/hooks/useShop";

export function useAdmin() {
  const ready = useHydrated();
  const admins = useStore(adminsStore);
  const session = useStore(adminSessionStore);
  const admin = useMemo(() => adminFromStores(admins, session), [admins, session]);
  return { ready, admin, hasOwner: admins.length > 0 };
}

/** Every order, newest first. */
export function useAllOrders() {
  const orders = useStore(ordersStore);
  return useMemo(() => [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [orders]);
}

export function useCustomers() {
  return useStore(usersStore);
}
