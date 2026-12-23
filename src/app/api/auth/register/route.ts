import { clientIp, fail, ok, rateLimit, readJson, route } from "@/server/http";
import { hashPassword } from "@/server/crypto";
import { features } from "@/server/env";
import { createUser, findUserRow, updateUser } from "@/server/users";
import { sendVerificationCode } from "@/server/verification";
import { sanitize } from "@/lib/validation";
import { normalisePhone, validateEmail, validateName, validatePassword, validatePhone } from "@/lib/shop-validation";

/**
 * Sign-up with the email form. The account is created switched off and a
 * 6-digit code is emailed; it starts working only after /api/auth/verify.
 */
export const POST = route(async (req) => {
  await rateLimit(`register:${clientIp(req)}`, 10, 3600);
  if (!features.email) return fail("Email sign-up isn't available right now. Please continue with Google.", 403);
  const body = await readJson<{ name?: string; email?: string; phone?: string; password?: string; website?: string }>(
    req,
  );
  const name = String(body.name ?? "");
  const email = sanitize(String(body.email ?? "")).toLowerCase();
  const phone = String(body.phone ?? "");
  const password = String(body.password ?? "");

  // Hidden "website" field: people never see it, bots fill it in. Pretend it worked and do nothing.
  if (body.website) return ok({ needsVerification: true, email });

  const nameErr = validateName(name);
  if (nameErr) return fail(nameErr, 400, "name");
  const emailErr = validateEmail(email);
  if (emailErr) return fail(emailErr, 400, "email");
  const phoneErr = validatePhone(phone);
  if (phoneErr) return fail(phoneErr, 400, "phone");
  const passErr = validatePassword(password);
  if (passErr) return fail(passErr, 400, "password");
  await rateLimit(`register:${email}`, 5, 3600);

  const existing = await findUserRow("email", email);
  if (existing?.email_verified)
    return fail("An account with this email already exists. Try logging in (or continue with Google).", 409, "email");

  let id: string;
  const details = { name: sanitize(name), phone: normalisePhone(phone), passwordHash: await hashPassword(password) };
  if (existing) {
    // An unfinished sign-up with this email: whoever can read the inbox finishes it, with these details
    id = existing.id;
    await updateUser(id, { name: details.name, phone: details.phone, password_hash: details.passwordHash });
  } else {
    id = await createUser({ ...details, email, emailVerified: false });
  }
  await sendVerificationCode({ id, name: details.name, email });
  return ok({ needsVerification: true, email });
});
