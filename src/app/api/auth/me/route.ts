import { ok, route } from "@/server/http";
import { sessionSubject } from "@/server/session";
import { getUser } from "@/server/users";

/** The logged-in customer, or null. */
export const GET = route(async () => {
  const id = await sessionSubject("user");
  return ok(id ? await getUser(id) : null);
});
