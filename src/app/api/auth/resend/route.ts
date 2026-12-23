import { clientIp, ok, rateLimit, readJson, route } from "@/server/http";
import { features } from "@/server/env";
import { findUserRow } from "@/server/users";
import { sendVerificationCode } from "@/server/verification";
import { sanitize } from "@/lib/validation";

/** Sends a new code. Always answers the same way, so it can't be used to check which emails have accounts. */
export const POST = route(async (req) => {
  await rateLimit(`resend:${clientIp(req)}`, 10, 3600);
  const body = await readJson<{ email?: string }>(req);
  const email = sanitize(String(body.email ?? ""))
    .toLowerCase()
    .slice(0, 190);
  await rateLimit(`resend:${email}`, 5, 3600);
  const user = features.email ? await findUserRow("email", email) : undefined;
  if (user && !user.email_verified) await sendVerificationCode({ id: user.id, name: user.name, email: user.email });
  return ok(true);
});
