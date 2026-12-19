import { STORE } from "@/config/store";
import { getProduct, getVariant } from "@/lib/catalog";
import type { CartLine, FulfilmentMode, OrderItem, OrderTotals } from "@/types/shop";

/** Turns cart lines into priced order items, dropping anything no longer on the menu. */
export function priceLines(lines: CartLine[]): OrderItem[] {
  const items: OrderItem[] = [];
  for (const line of lines) {
    const product = getProduct(line.productId);
    const variant = getVariant(line.productId, line.variantId);
    if (!product || !variant || !product.orderable) continue;
    items.push({
      productId: product.id,
      variantId: variant.id,
      name: product.name,
      variantLabel: variant.label,
      diet: product.diet,
      unitPrice: variant.price,
      qty: line.qty,
      lineTotal: variant.price * line.qty,
    });
  }
  return items;
}

export function computeTotals(itemTotal: number, fulfilment: FulfilmentMode): OrderTotals {
  let deliveryFee: number | null = null;
  if (fulfilment === "pickup") deliveryFee = 0;
  else if (STORE.freeDeliveryAbove !== null && itemTotal >= STORE.freeDeliveryAbove) deliveryFee = 0;
  else deliveryFee = STORE.deliveryFee;

  const packagingFee = STORE.packagingFee;
  const grandTotal = itemTotal + (deliveryFee ?? 0) + (packagingFee ?? 0);
  return { itemTotal, deliveryFee, packagingFee, grandTotal };
}

/** Amount still needed to reach the delivery minimum, or 0. */
export function shortfallForDelivery(itemTotal: number) {
  if (STORE.minOrderForDelivery === null) return 0;
  return Math.max(0, STORE.minOrderForDelivery - itemTotal);
}

export function rupees(n: number) {
  return `${STORE.currency}${n.toLocaleString("en-IN")}`;
}
