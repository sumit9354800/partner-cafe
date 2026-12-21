import { after } from "next/server";
import { ok, readJson, route, siteOrigin } from "@/server/http";
import { requireAdminId } from "@/server/session";
import { updateByAdmin } from "@/server/orders";
import { flushOutbox } from "@/server/mail";
import type { OrderStatus } from "@/types/shop";

/** Moves an order to its next status (or cancels it). The customer gets an email for the important steps. */
export const PATCH = route<{ params: Promise<{ id: string }> }>(async (req, { params }) => {
  await requireAdminId();
  const body = await readJson<{ status?: OrderStatus; note?: string }>(req);
  const order = await updateByAdmin((await params).id, String(body.status) as OrderStatus, body.note, siteOrigin(req));
  after(flushOutbox);
  return ok(order);
});
