import { clientIp, ok, rateLimit, readJson, route } from "@/server/http";
import { startSession } from "@/server/session";
import { getUser } from "@/server/users";
import { verifyCode } from "@/server/verification";
import { sanitize } from "@/lib/validation";

/** Checks the 6-digit email code, switches the account on and logs the person in. */
export const POST = route(async (req) => {
  await rateLimit(`verify:${clientIp(req)}`, 30, 900);
  const body = await readJson<{ email?: string; code?: string }>(req);
  const email = sanitize(String(body.email ?? ""))
    .toLowerCase()
    .slice(0, 190);
  const userId = await verifyCode(email, String(body.code ?? "").replace(/\s/g, ""));
  await startSession("user", userId);
  return ok(await getUser(userId));
});
