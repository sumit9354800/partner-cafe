import { ok, route } from "@/server/http";
import { requireAdminId } from "@/server/session";
import { listCustomers } from "@/server/users";

export const GET = route(async () => {
  await requireAdminId();
  return ok(await listCustomers());
});
