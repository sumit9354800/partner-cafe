import { after } from "next/server";
import { ok, rateLimit, readJson, route, siteOrigin } from "@/server/http";
import { requireUserId } from "@/server/session";
import { myOrders, placeOrder, type PlaceOrderInput } from "@/server/orders";
import { flushOutbox } from "@/server/mail";

/** The customer's own orders, newest first. */
export const GET = route(async () => {
  const userId = await requireUserId();
  return ok(await myOrders(userId));
});

/** Places an order (Cash on Delivery / Pay at Outlet only). */
export const POST = route(async (req) => {
  const userId = await requireUserId();
  await rateLimit(`order:${userId}`, 15, 3600);
  const input = await readJson<PlaceOrderInput>(req);
  const order = await placeOrder(userId, input, siteOrigin(req));
  after(flushOutbox);
  return ok(order, { status: 201 });
});
