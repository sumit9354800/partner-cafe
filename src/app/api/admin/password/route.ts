import { fail, ok, rateLimit, readJson, route } from "@/server/http";
import { hashPassword, verifyPassword } from "@/server/crypto";
import { endOtherSessions, requireAdminId } from "@/server/session";
import { getAdminRow, setAdminPassword } from "@/server/admins";
import { validatePassword } from "@/lib/shop-validation";

export const POST = route(async (req) => {
  const adminId = await requireAdminId();
  await rateLimit(`admin-password:${adminId}`, 10, 900);
  const body = await readJson<{ current?: string; next?: string }>(req);
  const row = await getAdminRow(adminId);
  if (!row || !(await verifyPassword(String(body.current ?? ""), row.password_hash)))
    return fail("Current password is incorrect.", 400, "current");
  const passErr = validatePassword(String(body.next ?? ""));
  if (passErr) return fail(passErr, 400, "next");
  await setAdminPassword(adminId, await hashPassword(String(body.next)));
  await endOtherSessions("admin", adminId);
  return ok(true);
});
