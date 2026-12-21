import { fail, ok, route } from "@/server/http";
import { requireUserId } from "@/server/session";
import { getOrder } from "@/server/orders";

export const GET = route<{ params: Promise<{ id: string }> }>(async (_req, { params }) => {
  const userId = await requireUserId();
  const order = await getOrder((await params).id);
  if (!order || order.userId !== userId) return fail("Order not found.", 404);
  return ok(order);
});
