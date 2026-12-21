import { PAYMENT_LABELS } from "@/config/store";
import { LOCATIONS, SITE } from "@/lib/constants";
import { formatDateTime } from "@/lib/order-status";
import { rupees } from "@/lib/pricing";
import type { Order } from "@/types/shop";

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Opens a print-ready kitchen ticket / bill (fits 80mm thermal printers). */
export function printOrder(order: Order) {
  const outlet = LOCATIONS.find((l) => l.id === order.outletId);
  const rows = order.items
    .map(
      (i) =>
        `<tr><td>${i.qty} × ${esc(i.name)}${i.variantLabel !== "Regular" ? `<br><small>${esc(i.variantLabel)}</small>` : ""}</td><td class="r">${rupees(i.lineTotal)}</td></tr>`,
    )
    .join("");
  const fee = (label: string, v: number | null) =>
    v === null ? "" : `<tr><td>${label}</td><td class="r">${v === 0 ? "FREE" : rupees(v)}</td></tr>`;
  const addr = order.address
    ? `${esc(order.address.line1)}, ${esc(order.address.line2)}${order.address.landmark ? `, ${esc(order.address.landmark)}` : ""}, ${esc(order.address.city)} ${esc(order.address.pincode)}`
    : "";
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${order.id}</title>
<style>
body{font:13px/1.45 ui-monospace,Menlo,monospace;width:72mm;margin:0 auto;padding:8px;color:#000}
h1{font-size:16px;text-align:center;margin:0}p{margin:2px 0}.c{text-align:center}.r{text-align:right;white-space:nowrap}
table{width:100%;border-collapse:collapse}td{padding:3px 0;vertical-align:top}hr{border:0;border-top:1px dashed #000;margin:8px 0}
.big{font-size:15px;font-weight:bold}small{color:#333}
</style></head><body>
<h1>${esc(SITE.name)}</h1><p class="c">${esc(outlet?.name ?? "")}</p><hr>
<p class="big">${order.id}</p><p>${formatDateTime(order.createdAt)}</p>
<p class="big">${order.fulfilment === "delivery" ? "DELIVERY" : "PICKUP"} · ${esc(PAYMENT_LABELS[order.paymentMethod])}</p><hr>
<table>${rows}</table><hr>
<table><tr><td>Item total</td><td class="r">${rupees(order.totals.itemTotal)}</td></tr>
${order.fulfilment === "delivery" ? fee("Delivery", order.totals.deliveryFee) : ""}${fee("Packaging", order.totals.packagingFee)}
<tr class="big"><td>TO PAY</td><td class="r">${rupees(order.totals.grandTotal)}</td></tr></table><hr>
<p><b>${esc(order.contact.name)}</b> · ${esc(order.contact.phone)}</p>${addr ? `<p>${addr}</p>` : ""}
${order.instructions ? `<hr><p><b>Note:</b> ${esc(order.instructions)}</p>` : ""}
<hr><p class="c">${esc(SITE.tagline)}</p>
<script>window.onload=()=>{window.print()}</script></body></html>`;
  const w = window.open("", "_blank", "width=420,height=640");
  if (!w) return false;
  w.document.open();
  w.document.write(html);
  w.document.close();
  return true;
}
