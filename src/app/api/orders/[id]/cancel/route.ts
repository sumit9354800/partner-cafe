import { after } from "next/server";
import { ok, route, siteOrigin } from "@/server/http";
import { requireUserId } from "@/server/session";
import { cancelByCustomer } from "@/server/orders";
import { flushOutbox } from "@/server/mail";

export const POST = route<{ params: Promise<{ id: string }> }>(async (req, { params }) => {
  const userId = await requireUserId();
  const order = await cancelByCustomer(userId, (await params).id, siteOrigin(req));
  after(flushOutbox);
  return ok(order);
});
