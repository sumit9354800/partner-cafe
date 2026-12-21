"use client";

import type { ReactNode } from "react";
import { shopStore } from "@/services/stores";
import type { ShopData } from "@/types/shop";

/**
 * Hands the menu the server rendered with to the browser's shared store before
 * any page component reads it, so the first paint already shows the database's
 * menu and photos (no default images first).
 */
export function ShopSeed({ data, children }: { data: ShopData | null; children: ReactNode }) {
  if (data) shopStore.seed(data);
  return <>{children}</>;
}
