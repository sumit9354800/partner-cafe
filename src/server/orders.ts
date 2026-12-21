import "server-only";
import { isDuplicateKey, run, select, selectOne, transaction } from "@/server/db";
import { HttpError } from "@/server/http";
import { getCatalog } from "@/server/catalog";
import { findCoupon, getSettings } from "@/server/shop-data";
import { getUser } from "@/server/users";
import { orderPlacedEmails, orderStatusEmail, queueEmail } from "@/server/mail";
import { STORE } from "@/config/store";
import { LOCATIONS } from "@/lib/constants";
import { computeTotals, priceLines, rupees, shortfallForDelivery } from "@/lib/pricing";
import { findProduct } from "@/lib/catalog";
import { evaluateCoupon, normaliseCode } from "@/lib/coupons";
import { resolveSettings } from "@/lib/settings";
import { sanitize } from "@/lib/validation";
import { normalisePhone, validateName, validatePhone } from "@/lib/shop-validation";
import { canAdminCancel, canCancel, nextStatuses } from "@/lib/order-flow";
import type { CartLine, FulfilmentMode, Order, OrderStatus, PaymentMethod } from "@/types/shop";

type OrderRow = { id: string; status: string; data: string; updated_at: Date };

const toOrder = (r: OrderRow): Order => ({ ...(JSON.parse(r.data) as Order), status: r.status as OrderStatus });

function newOrderId() {
  const d = new Date(Date.now() + 5.5 * 3_600_000); // India date
  const date = d.toISOString().slice(2, 10).replace(/-/g, "");
  const rand = crypto.getRandomValues(new Uint32Array(1))[0] % 10000;
  return `${STORE.orderPrefix}-${date}-${String(rand).padStart(4, "0")}`;
}

export type PlaceOrderInput = {
  lines: CartLine[];
  fulfilment: FulfilmentMode;
  outletId: string;
  addressId?: string;
  contact: { name: string; phone: string };
  instructions?: string;
  couponCode?: string;
};

/** Has this customer already used the code on an order that wasn't cancelled? */
async function usedCouponBefore(userId: string, code: string) {
  return Boolean(
    await selectOne("SELECT id FROM orders WHERE user_id = ? AND coupon_code = ? AND status <> 'cancelled' LIMIT 1", [
      userId,
      code,
    ]),
  );
}

export async function placeOrder(userId: string, input: PlaceOrderInput, siteUrl: string): Promise<Order> {
  const user = await getUser(userId);
  if (!user) throw new HttpError(401, "Please log in again.");

  // 1. Cart lines: only well-formed lines with sensible quantities
  if (!Array.isArray(input.lines) || input.lines.length === 0) throw new HttpError(400, "Your cart is empty.");
  if (input.lines.length > 50)
    throw new HttpError(400, "That's a lot of items! Please call the cafe for large orders.");
  const lines: CartLine[] = [];
  for (const l of input.lines) {
    const qty = Number(l?.qty);
    if (
      typeof l?.productId !== "string" ||
      typeof l?.variantId !== "string" ||
      !Number.isInteger(qty) ||
      qty < 1 ||
      qty > STORE.maxQtyPerLine
    )
      throw new HttpError(400, "Please check the quantities in your cart.");
    lines.push({ key: `${l.productId}::${l.variantId}`, productId: l.productId, variantId: l.variantId, qty });
  }

  // 2. Prices always come from the live menu, never from the browser
  const catalog = await getCatalog();
  const items = priceLines(lines, catalog);
  if (items.length !== lines.length)
    throw new HttpError(409, "Some items in your cart are no longer on the menu. Please review your cart.");
  const soldOut = items.find((i) => findProduct(catalog, i.productId)?.available === false);
  if (soldOut) throw new HttpError(409, `${soldOut.name} is sold out right now. Please remove it from your cart.`);

  const fulfilment: FulfilmentMode = input.fulfilment === "pickup" ? "pickup" : "delivery";
  const outlet = LOCATIONS.find((l) => l.id === input.outletId);
  if (!outlet) throw new HttpError(400, "Please choose an outlet.");
  const settings = resolveSettings(await getSettings());
  if (!settings.outletsOpen[outlet.id])
    throw new HttpError(409, `The ${outlet.name} outlet isn't taking online orders right now. Try the other outlet.`);

  // 3. Contact details. Emails always go to the account's own email address.
  const nameErr = validateName(String(input.contact?.name ?? ""));
  if (nameErr) throw new HttpError(400, nameErr, "name");
  const phoneErr = validatePhone(String(input.contact?.phone ?? ""));
  if (phoneErr) throw new HttpError(400, phoneErr, "phone");

  const itemTotal = items.reduce((s, i) => s + i.lineTotal, 0);
  let address: Order["address"];
  if (fulfilment === "delivery") {
    address = user.addresses.find((a) => a.id === input.addressId);
    if (!address) throw new HttpError(400, "Please choose a delivery address.", "address");
    const short = shortfallForDelivery(itemTotal, settings);
    if (short > 0) throw new HttpError(400, `Add ${rupees(short)} more for delivery.`);
  }

  let coupon: Order["coupon"];
  if (input.couponCode) {
    const code = normaliseCode(String(input.couponCode));
    const found = await findCoupon(code);
    const res = evaluateCoupon(found, itemTotal, false);
    if (!res.ok) throw new HttpError(400, res.error, "coupon");
    if (found?.oncePerCustomer && (await usedCouponBefore(userId, code)))
      throw new HttpError(400, `You've already used ${code}.`, "coupon");
    coupon = { code, discount: res.data };
  }

  const paymentMethod: PaymentMethod = fulfilment === "delivery" ? "cod" : "pay-at-outlet";
  const now = new Date();
  const base: Omit<Order, "id"> = {
    userId,
    createdAt: now.toISOString(),
    status: "placed",
    statusHistory: [{ status: "placed", at: now.toISOString() }],
    fulfilment,
    outletId: outlet.id,
    address,
    contact: {
      name: sanitize(input.contact.name),
      phone: normalisePhone(input.contact.phone),
      email: user.email,
    },
    instructions: input.instructions ? sanitize(String(input.instructions)).slice(0, 300) || undefined : undefined,
    paymentMethod,
    coupon,
    items,
    totals: computeTotals(itemTotal, fulfilment, settings, coupon?.discount ?? 0),
  };

  // 4. Save, retrying if the random order number is already taken
  for (let attempt = 0; attempt < 6; attempt++) {
    const order: Order = { ...base, id: newOrderId() };
    try {
      await transaction(async (conn) => {
        await run(
          `INSERT INTO orders (id, user_id, status, fulfilment, outlet_id, coupon_code, grand_total, data, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            order.id,
            userId,
            order.status,
            fulfilment,
            outlet.id,
            coupon?.code ?? null,
            order.totals.grandTotal,
            JSON.stringify(order),
            now,
            now,
          ],
          conn,
        );
        for (const email of orderPlacedEmails(order, siteUrl)) await queueEmail(email, conn);
      });
      return order;
    } catch (e) {
      if (!isDuplicateKey(e)) throw e;
    }
  }
  throw new HttpError(503, "Couldn't place the order. Please try again.");
}

export async function myOrders(userId: string) {
  return (
    await select<OrderRow>(
      "SELECT id, status, data, updated_at FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 100",
      [userId],
    )
  ).map(toOrder);
}

export async function getOrder(id: string) {
  const row = await selectOne<OrderRow>("SELECT id, status, data, updated_at FROM orders WHERE id = ?", [id]);
  return row ? toOrder(row) : undefined;
}

/** Saves a status change (with a row lock so two clicks can't clash) and emails the customer. */
async function changeStatus(
  id: string,
  check: (o: Order) => string | null,
  status: OrderStatus,
  note: string | undefined,
  siteUrl: string,
) {
  return transaction(async (conn) => {
    const row = await selectOne<OrderRow>(
      "SELECT id, status, data, updated_at FROM orders WHERE id = ? FOR UPDATE",
      [id],
      conn,
    );
    if (!row) throw new HttpError(404, "Order not found.");
    const order = toOrder(row);
    const problem = check(order);
    if (problem) throw new HttpError(409, problem);
    const now = new Date();
    const updated: Order = {
      ...order,
      status,
      statusHistory: [...order.statusHistory, { status, at: now.toISOString(), ...(note ? { note } : {}) }],
    };
    await run(
      "UPDATE orders SET status = ?, data = ?, updated_at = ? WHERE id = ?",
      [status, JSON.stringify(updated), now, id],
      conn,
    );
    const email = orderStatusEmail(updated, siteUrl, note);
    if (email) await queueEmail(email, conn);
    return updated;
  });
}

export async function cancelByCustomer(userId: string, id: string, siteUrl: string) {
  return changeStatus(
    id,
    (o) =>
      o.userId !== userId
        ? "Order not found."
        : canCancel(o)
          ? null
          : "This order can no longer be cancelled. Please call the cafe.",
    "cancelled",
    "Cancelled by customer",
    siteUrl,
  );
}

export async function updateByAdmin(id: string, status: OrderStatus, rawNote: string | undefined, siteUrl: string) {
  const note = rawNote ? sanitize(String(rawNote)).slice(0, 200) || undefined : undefined;
  return changeStatus(
    id,
    (o) =>
      (status === "cancelled" ? canAdminCancel(o) : nextStatuses(o).includes(status))
        ? null
        : "This status change isn't allowed. Someone may have updated the order already.",
    status,
    note,
    siteUrl,
  );
}

/** Orders for the admin panel: everything changed after `since`, or the latest 500. */
export async function adminOrders(since?: Date) {
  const rows = since
    ? await select<OrderRow>(
        "SELECT id, status, data, updated_at FROM orders WHERE updated_at > ? ORDER BY created_at DESC LIMIT 500",
        [since],
      )
    : await select<OrderRow>("SELECT id, status, data, updated_at FROM orders ORDER BY created_at DESC LIMIT 500");
  return rows.map(toOrder);
}
