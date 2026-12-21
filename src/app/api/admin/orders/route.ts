import { after } from "next/server";
import { ok, route } from "@/server/http";
import { requireAdminId } from "@/server/session";
import { adminOrders } from "@/server/orders";
import { flushOutbox } from "@/server/mail";

/**
 * Orders for the admin panel. The panel asks every few seconds with ?since=
 * (the `now` from its last answer) and gets only what changed.
 */
export const GET = route(async (req) => {
  await requireAdminId();
  const sinceParam = new URL(req.url).searchParams.get("since");
  const since = sinceParam ? new Date(sinceParam) : undefined;
  const now = new Date();
  const orders = await adminOrders(
    since && !Number.isNaN(since.getTime()) ? new Date(since.getTime() - 2000) : undefined,
  );
  // Also a good moment to retry any emails that failed earlier
  after(flushOutbox);
  return ok({ orders, now: now.toISOString(), full: !since });
});
