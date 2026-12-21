import { sanitize } from "@/lib/validation";
import { delay, uid } from "@/lib/storage";
import { hashPassword, newSalt, safeEqual } from "@/lib/password";
import { validateEmail, validateName, validatePassword } from "@/lib/shop-validation";
import { adminSessionStore, adminsStore, settingsStore } from "@/services/stores";
import type { AdminAccount, Result, ShopSettings } from "@/types/shop";

/**
 * Admin service (browser demo). The first visit to /admin creates the owner
 * account; after that only login is possible. With a real backend this must
 * move to the server — anything in the browser can be read by its user.
 */

export type PublicAdmin = Omit<AdminAccount, "passwordHash" | "salt">;

const toPublic = (a: AdminAccount): PublicAdmin => ({ id: a.id, name: a.name, email: a.email, createdAt: a.createdAt });

export async function setupOwner(input: {
  name: string;
  email: string;
  password: string;
}): Promise<Result<PublicAdmin>> {
  await delay(400);
  if (adminsStore.get().length > 0) return { ok: false, error: "An admin account already exists. Please log in." };
  const nameErr = validateName(input.name);
  if (nameErr) return { ok: false, error: nameErr, field: "name" };
  const emailErr = validateEmail(input.email);
  if (emailErr) return { ok: false, error: emailErr, field: "email" };
  const passErr = validatePassword(input.password);
  if (passErr) return { ok: false, error: passErr, field: "password" };
  const salt = newSalt();
  const admin: AdminAccount = {
    id: uid("adm_"),
    name: sanitize(input.name),
    email: sanitize(input.email).toLowerCase(),
    salt,
    passwordHash: await hashPassword(input.password, salt),
    createdAt: new Date().toISOString(),
  };
  adminsStore.set([admin]);
  adminSessionStore.set({ adminId: admin.id });
  return { ok: true, data: toPublic(admin) };
}

export async function adminLogin(input: { email: string; password: string }): Promise<Result<PublicAdmin>> {
  await delay(400);
  const email = sanitize(input.email).toLowerCase();
  const admin = adminsStore.get().find((a) => a.email === email);
  const fail = { ok: false as const, error: "Email or password is incorrect." };
  if (!admin) return fail;
  const hash = await hashPassword(input.password, admin.salt);
  if (!safeEqual(hash, admin.passwordHash)) return fail;
  adminSessionStore.set({ adminId: admin.id });
  return { ok: true, data: toPublic(admin) };
}

export function adminLogout() {
  adminSessionStore.set(null);
}

export function adminFromStores(admins: AdminAccount[], session: { adminId: string } | null): PublicAdmin | null {
  if (!session) return null;
  const a = admins.find((x) => x.id === session.adminId);
  return a ? toPublic(a) : null;
}

export async function changeAdminPassword(adminId: string, current: string, next: string): Promise<Result<true>> {
  await delay(400);
  const admin = adminsStore.get().find((a) => a.id === adminId);
  if (!admin) return { ok: false, error: "Account not found." };
  if (!safeEqual(await hashPassword(current, admin.salt), admin.passwordHash))
    return { ok: false, error: "Current password is incorrect.", field: "current" };
  const passErr = validatePassword(next);
  if (passErr) return { ok: false, error: passErr, field: "next" };
  const salt = newSalt();
  const passwordHash = await hashPassword(next, salt);
  adminsStore.set((list) => list.map((a) => (a.id === adminId ? { ...a, salt, passwordHash } : a)));
  return { ok: true, data: true };
}

export function saveSettings(patch: Partial<ShopSettings>) {
  settingsStore.set((s) => ({ ...s, ...patch }));
}
