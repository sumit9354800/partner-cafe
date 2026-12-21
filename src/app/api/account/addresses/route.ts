import { fail, ok, readJson, route } from "@/server/http";
import { newId } from "@/server/crypto";
import { requireUserId } from "@/server/session";
import { saveAddress } from "@/server/users";
import { sanitize } from "@/lib/validation";
import { normalisePhone, validateAddress } from "@/lib/shop-validation";
import type { Address } from "@/types/shop";

/** Adds an address, or updates one when `id` is given. */
export const POST = route(async (req) => {
  const userId = await requireUserId();
  const input = await readJson<Partial<Address>>(req);
  const label = input.label === "Work" || input.label === "Other" ? input.label : "Home";
  const raw = {
    label,
    name: String(input.name ?? ""),
    phone: String(input.phone ?? ""),
    line1: String(input.line1 ?? ""),
    line2: String(input.line2 ?? ""),
    landmark: input.landmark ? String(input.landmark) : undefined,
    city: String(input.city ?? ""),
    pincode: String(input.pincode ?? "").trim(),
  } as const;
  const errors = validateAddress(raw);
  const first = Object.entries(errors)[0];
  if (first) return fail(first[1]!, 400, first[0]);
  const address: Address = {
    id: typeof input.id === "string" && /^[\w-]{1,40}$/.test(input.id) ? input.id : newId("a_"),
    label,
    name: sanitize(raw.name),
    phone: normalisePhone(raw.phone),
    line1: sanitize(raw.line1),
    line2: sanitize(raw.line2),
    landmark: raw.landmark ? sanitize(raw.landmark) || undefined : undefined,
    city: sanitize(raw.city),
    pincode: raw.pincode,
  };
  if (!(await saveAddress(userId, address))) return fail("Couldn't save this address (you can keep up to 10).", 400);
  return ok(address);
});
