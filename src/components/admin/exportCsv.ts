import { PAYMENT_LABELS } from "@/config/store";
import { LOCATIONS } from "@/lib/constants";
import { STATUS_LABEL } from "@/lib/order-status";
import type { Order } from "@/types/shop";

const cell = (v: string | number | null | undefined) => {
  const s = v === null || v === undefined ? "" : String(v);
  // Quote, escape quotes, and stop spreadsheet formula injection.
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
};

/** Downloads orders as a CSV file that opens in Excel / Google Sheets. */
export function downloadOrdersCsv(orders: Order[]) {
  const header = [
    "Order no.",
    "Date",
    "Time",
    "Status",
    "Type",
    "Outlet",
    "Customer",
    "Phone",
    "Email",
    "Address",
    "Items",
    "Item total",
    "Discount",
    "Coupon",
    "Delivery fee",
    "Packaging",
    "Total",
    "Payment",
    "Instructions",
  ];
  const rows = orders.map((o) => {
    const d = new Date(o.createdAt);
    const a = o.address;
    return [
      o.id,
      d.toLocaleDateString("en-IN"),
      d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
      STATUS_LABEL[o.status],
      o.fulfilment === "delivery" ? "Delivery" : "Pickup",
      LOCATIONS.find((l) => l.id === o.outletId)?.name ?? o.outletId,
      o.contact.name,
      o.contact.phone,
      o.contact.email,
      a ? [a.line1, a.line2, a.landmark, a.city, a.pincode].filter(Boolean).join(", ") : "",
      o.items.map((i) => `${i.qty}x ${i.name}${i.variantLabel !== "Regular" ? ` (${i.variantLabel})` : ""}`).join("; "),
      o.totals.itemTotal,
      o.totals.discount ?? 0,
      o.coupon?.code ?? "",
      o.totals.deliveryFee ?? "",
      o.totals.packagingFee ?? "",
      o.totals.grandTotal,
      PAYMENT_LABELS[o.paymentMethod],
      o.instructions ?? "",
    ].map(cell);
  });
  const csv = "\uFEFF" + [header.map(cell), ...rows].map((r) => r.join(",")).join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = `partners-cafe-orders-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}
