import { STORE } from "@/config/store";
import { LOCATIONS } from "@/lib/constants";
import type { ShopSettings } from "@/types/shop";

/** Defaults from src/config/store.ts, overridden by what the cafe saves in the admin panel. */
export function resolveSettings(saved: Partial<ShopSettings>): ShopSettings {
  return {
    deliveryFee: saved.deliveryFee !== undefined ? saved.deliveryFee : STORE.deliveryFee,
    freeDeliveryAbove: saved.freeDeliveryAbove !== undefined ? saved.freeDeliveryAbove : STORE.freeDeliveryAbove,
    packagingFee: saved.packagingFee !== undefined ? saved.packagingFee : STORE.packagingFee,
    minOrderForDelivery:
      saved.minOrderForDelivery !== undefined ? saved.minOrderForDelivery : STORE.minOrderForDelivery,
    outletsOpen: Object.fromEntries(LOCATIONS.map((l) => [l.id, saved.outletsOpen?.[l.id] ?? true])),
  };
}
