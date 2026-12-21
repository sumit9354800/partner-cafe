import { ok, route } from "@/server/http";
import { endSession } from "@/server/session";

export const POST = route(async () => {
  await endSession("user");
  return ok(true);
});
