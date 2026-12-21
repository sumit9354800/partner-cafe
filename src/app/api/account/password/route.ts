import { fail, ok, rateLimit, readJson, route } from "@/server/http";
import { hashPassword, verifyPassword } from "@/server/crypto";
import { endOtherSessions, requireUserId } from "@/server/session";
import { findUserRow, updateUser } from "@/server/users";
import { validatePassword } from "@/lib/shop-validation";

/** Changes the password. Google-only accounts can set a first password without a current one. */
export const POST = route(async (req) => {
  const userId = await requireUserId();
  await rateLimit(`password:${userId}`, 10, 900);
  const body = await readJson<{ current?: string; next?: string }>(req);
  const row = await findUserRow("id", userId);
  if (!row) return fail("Please log in again.", 401);
  if (row.password_hash && !(await verifyPassword(String(body.current ?? ""), row.password_hash)))
    return fail("Current password is incorrect.", 400, "current");
  const passErr = validatePassword(String(body.next ?? ""));
  if (passErr) return fail(passErr, 400, "next");
  await updateUser(userId, { password_hash: await hashPassword(String(body.next)) });
  await endOtherSessions("user", userId);
  return ok(true);
});
