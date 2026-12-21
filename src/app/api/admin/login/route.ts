import { clientIp, fail, ok, rateLimit, readJson, route } from "@/server/http";
import { verifyPassword } from "@/server/crypto";
import { startSession } from "@/server/session";
import { findAdminByEmail, getAdmin } from "@/server/admins";
import { sanitize } from "@/lib/validation";

export const POST = route(async (req) => {
  const body = await readJson<{ email?: string; password?: string }>(req);
  const email = sanitize(String(body.email ?? ""))
    .toLowerCase()
    .slice(0, 190);
  await rateLimit(`admin-login:${clientIp(req)}`, 15, 900);
  await rateLimit(`admin-login:${email}`, 6, 900);
  const row = await findAdminByEmail(email);
  if (!(await verifyPassword(String(body.password ?? ""), row?.password_hash)) || !row)
    return fail("Email or password is incorrect.", 401);
  await startSession("admin", row.id);
  return ok(await getAdmin(row.id));
});
