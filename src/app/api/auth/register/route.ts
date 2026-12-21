import { clientIp, fail, ok, rateLimit, readJson, route } from "@/server/http";
import { hashPassword } from "@/server/crypto";
import { createUser, findUserRow, getUser } from "@/server/users";
import { startSession } from "@/server/session";
import { sanitize } from "@/lib/validation";
import { normalisePhone, validateEmail, validateName, validatePassword, validatePhone } from "@/lib/shop-validation";

export const POST = route(async (req) => {
  await rateLimit(`register:${clientIp(req)}`, 10, 3600);
  const body = await readJson<{ name?: string; email?: string; phone?: string; password?: string }>(req);
  const name = String(body.name ?? "");
  const email = sanitize(String(body.email ?? "")).toLowerCase();
  const phone = String(body.phone ?? "");
  const password = String(body.password ?? "");

  const nameErr = validateName(name);
  if (nameErr) return fail(nameErr, 400, "name");
  const emailErr = validateEmail(email);
  if (emailErr) return fail(emailErr, 400, "email");
  const phoneErr = validatePhone(phone);
  if (phoneErr) return fail(phoneErr, 400, "phone");
  const passErr = validatePassword(password);
  if (passErr) return fail(passErr, 400, "password");
  if (await findUserRow("email", email))
    return fail("An account with this email already exists. Try logging in (or continue with Google).", 409, "email");

  const id = await createUser({
    name: sanitize(name),
    email,
    phone: normalisePhone(phone),
    passwordHash: await hashPassword(password),
    emailVerified: false,
  });
  await startSession("user", id);
  return ok(await getUser(id));
});
