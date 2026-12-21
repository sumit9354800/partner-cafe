import { fail, ok, readJson, route } from "@/server/http";
import { requireUserId } from "@/server/session";
import { getUser, updateUser } from "@/server/users";
import { sanitize } from "@/lib/validation";
import { normalisePhone, validateName, validatePhone } from "@/lib/shop-validation";

/** Updates name and mobile number. */
export const PATCH = route(async (req) => {
  const userId = await requireUserId();
  const body = await readJson<{ name?: string; phone?: string }>(req);
  const nameErr = validateName(String(body.name ?? ""));
  if (nameErr) return fail(nameErr, 400, "name");
  const phoneErr = validatePhone(String(body.phone ?? ""));
  if (phoneErr) return fail(phoneErr, 400, "phone");
  await updateUser(userId, { name: sanitize(String(body.name)), phone: normalisePhone(String(body.phone)) });
  return ok(await getUser(userId));
});
