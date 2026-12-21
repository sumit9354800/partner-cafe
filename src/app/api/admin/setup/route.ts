import { clientIp, fail, ok, rateLimit, readJson, route } from "@/server/http";
import { hashPassword, newId, safeEqual } from "@/server/crypto";
import { startSession } from "@/server/session";
import { getAdmin, hasOwner, insertAdmin } from "@/server/admins";
import { env } from "@/server/env";
import { isDuplicateKey } from "@/server/db";
import { sanitize } from "@/lib/validation";
import { validateEmail, validateName, validatePassword } from "@/lib/shop-validation";

/** Creates the first (owner) admin account. Needs ADMIN_SETUP_KEY so a stranger can't claim the panel first. */
export const POST = route(async (req) => {
  await rateLimit(`setup:${clientIp(req)}`, 10, 900);
  if (!env.adminSetupKey) return fail("Set ADMIN_SETUP_KEY in the server settings first.", 403);
  if (await hasOwner()) return fail("An admin account already exists. Please log in.", 409);
  const body = await readJson<{ name?: string; email?: string; password?: string; setupKey?: string }>(req);
  if (!safeEqual(String(body.setupKey ?? ""), env.adminSetupKey))
    return fail("Setup key is incorrect.", 403, "setupKey");
  const nameErr = validateName(String(body.name ?? ""));
  if (nameErr) return fail(nameErr, 400, "name");
  const email = sanitize(String(body.email ?? "")).toLowerCase();
  const emailErr = validateEmail(email);
  if (emailErr) return fail(emailErr, 400, "email");
  const passErr = validatePassword(String(body.password ?? ""));
  if (passErr) return fail(passErr, 400, "password");
  const id = newId("adm_");
  try {
    await insertAdmin({
      id,
      name: sanitize(String(body.name)),
      email,
      passwordHash: await hashPassword(String(body.password)),
    });
  } catch (e) {
    if (isDuplicateKey(e)) return fail("An admin account already exists. Please log in.", 409);
    throw e;
  }
  await startSession("admin", id);
  return ok(await getAdmin(id));
});
