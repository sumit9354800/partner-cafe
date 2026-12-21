import { ok, route } from "@/server/http";
import { requireUserId } from "@/server/session";
import { deleteAddress } from "@/server/users";

export const DELETE = route<{ params: Promise<{ id: string }> }>(async (_req, { params }) => {
  const userId = await requireUserId();
  await deleteAddress(userId, (await params).id);
  return ok(true);
});
