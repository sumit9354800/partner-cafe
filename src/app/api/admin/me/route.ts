import { ok, route } from "@/server/http";
import { sessionSubject } from "@/server/session";
import { getAdmin, hasOwner } from "@/server/admins";
import { env, features } from "@/server/env";

/** Who is logged in to the admin panel, and whether the owner account still needs creating. */
export const GET = route(async () => {
  const id = await sessionSubject("admin");
  const admin = id ? await getAdmin(id) : null;
  return ok({
    admin,
    hasOwner: await hasOwner(),
    setupKeyConfigured: Boolean(env.adminSetupKey),
    emailConfigured: features.email,
  });
});
