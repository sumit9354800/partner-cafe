/**
 * Online ordering settings.
 *
 * Fees and minimums are left as `null` until the cafe confirms them.
 * While a value is null the site shows "Confirmed by the cafe" instead of
 * inventing a number. Set a number (in ₹) to start charging it.
 */
export const STORE = {
  currency: "₹",

  /** Delivery charge per order in ₹. null = not set yet. */
  deliveryFee: null as number | null,
  /** Orders at or above this item total get free delivery. null = no free-delivery rule. */
  freeDeliveryAbove: null as number | null,
  /** Packaging charge per order in ₹. null = not set yet. */
  packagingFee: null as number | null,
  /** Minimum item total for delivery orders. null = no minimum. */
  minOrderForDelivery: null as number | null,

  /** Max quantity of a single line in the cart. */
  maxQtyPerLine: 20,

  /** Prefix for order numbers, e.g. PC-241219-4821. */
  orderPrefix: "PC",

  /**
   * Demo mode: no backend is connected yet. Accounts, carts and orders live
   * in this browser only and are NOT sent to the cafe. The UI says so clearly.
   * Set to false once the API is connected.
   */
  demoMode: true,
} as const;

export const FULFILMENT_OPTIONS = [
  {
    id: "delivery",
    label: "Delivery",
    description: "To your door",
  },
  {
    id: "pickup",
    label: "Pickup",
    description: "From the outlet",
  },
] as const;

export const PAYMENT_LABELS = {
  cod: "Cash on Delivery",
  "pay-at-outlet": "Pay at Outlet",
} as const;
