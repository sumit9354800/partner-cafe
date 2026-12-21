import { clientIp, fail, ok, rateLimit, readJson, route } from "@/server/http";
import { verifyPassword } from "@/server/crypto";
import { findUserRow, getUser } from "@/server/users";
import { startSession } from "@/server/session";
import { sanitize } from "@/lib/validation";

export const POST = route(async (req) => {
  const body = await readJson<{ email?: string; password?: string }>(req);
  const email = sanitize(String(body.email ?? ""))
    .toLowerCase()
    .slice(0, 190);
  await rateLimit(`login:${clientIp(req)}`, 30, 900);
  await rateLimit(`login:${email}`, 8, 900);
  const row = await findUserRow("email", email);
  const valid = await verifyPassword(String(body.password ?? ""), row?.password_hash);
  if (!row || !valid) {
    if (row && !row.password_hash) return fail("This account uses Google sign-in. Tap “Continue with Google”.", 401);
    return fail("Email or password is incorrect.", 401);
  }
  await startSession("user", row.id);
  return ok(await getUser(row.id));
});
