import { sanitize } from "@/lib/validation";
import { delay, uid } from "@/lib/storage";
import { hashPassword, newSalt, safeEqual } from "@/lib/password";
import {
  normalisePhone,
  validateAddress,
  validateEmail,
  validateName,
  validatePassword,
  validatePhone,
} from "@/lib/shop-validation";
import { sessionStore, usersStore } from "@/services/stores";
import type { Address, Result, StoredUser, User } from "@/types/shop";

/**
 * Auth service (browser demo). Every function is async and returns a Result,
 * matching how a real API client would behave, so pages won't change when
 * these bodies are swapped for fetch() calls.
 */

function toPublic(u: StoredUser): User {
  return { id: u.id, name: u.name, email: u.email, phone: u.phone, createdAt: u.createdAt, addresses: u.addresses };
}

function findById(id: string) {
  return usersStore.get().find((u) => u.id === id);
}

function updateUser(id: string, patch: (u: StoredUser) => StoredUser) {
  usersStore.set((list) => list.map((u) => (u.id === id ? patch(u) : u)));
  const u = findById(id);
  return u ? toPublic(u) : undefined;
}

export function currentUser(): User | null {
  const session = sessionStore.get();
  if (!session) return null;
  const u = findById(session.userId);
  return u ? toPublic(u) : null;
}

export async function register(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
}): Promise<Result<User>> {
  await delay();
  const nameErr = validateName(input.name);
  if (nameErr) return { ok: false, error: nameErr, field: "name" };
  const emailErr = validateEmail(input.email);
  if (emailErr) return { ok: false, error: emailErr, field: "email" };
  const phoneErr = validatePhone(input.phone);
  if (phoneErr) return { ok: false, error: phoneErr, field: "phone" };
  const passErr = validatePassword(input.password);
  if (passErr) return { ok: false, error: passErr, field: "password" };

  const email = sanitize(input.email).toLowerCase();
  if (usersStore.get().some((u) => u.email === email)) {
    return { ok: false, error: "An account with this email already exists. Try logging in.", field: "email" };
  }

  const salt = newSalt();
  const user: StoredUser = {
    id: uid("u_"),
    name: sanitize(input.name),
    email,
    phone: normalisePhone(input.phone),
    createdAt: new Date().toISOString(),
    addresses: [],
    salt,
    passwordHash: await hashPassword(input.password, salt),
  };
  usersStore.set((list) => [...list, user]);
  sessionStore.set({ userId: user.id });
  return { ok: true, data: toPublic(user) };
}

export async function login(input: { email: string; password: string }): Promise<Result<User>> {
  await delay();
  const email = sanitize(input.email).toLowerCase();
  const user = usersStore.get().find((u) => u.email === email);
  // Same message for unknown email and wrong password.
  const fail = { ok: false as const, error: "Email or password is incorrect." };
  if (!user) return fail;
  const hash = await hashPassword(input.password, user.salt);
  if (!safeEqual(hash, user.passwordHash)) return fail;
  sessionStore.set({ userId: user.id });
  return { ok: true, data: toPublic(user) };
}

export async function logout() {
  sessionStore.set(null);
}

export async function updateProfile(userId: string, input: { name: string; phone: string }): Promise<Result<User>> {
  await delay(300);
  const nameErr = validateName(input.name);
  if (nameErr) return { ok: false, error: nameErr, field: "name" };
  const phoneErr = validatePhone(input.phone);
  if (phoneErr) return { ok: false, error: phoneErr, field: "phone" };
  const user = updateUser(userId, (u) => ({ ...u, name: sanitize(input.name), phone: normalisePhone(input.phone) }));
  return user ? { ok: true, data: user } : { ok: false, error: "Account not found." };
}

export async function changePassword(userId: string, input: { current: string; next: string }): Promise<Result<true>> {
  await delay();
  const user = findById(userId);
  if (!user) return { ok: false, error: "Account not found." };
  const hash = await hashPassword(input.current, user.salt);
  if (!safeEqual(hash, user.passwordHash))
    return { ok: false, error: "Current password is incorrect.", field: "current" };
  const passErr = validatePassword(input.next);
  if (passErr) return { ok: false, error: passErr, field: "next" };
  const salt = newSalt();
  const passwordHash = await hashPassword(input.next, salt);
  updateUser(userId, (u) => ({ ...u, salt, passwordHash }));
  return { ok: true, data: true };
}

export async function saveAddress(
  userId: string,
  input: Omit<Address, "id"> & { id?: string },
): Promise<Result<Address>> {
  await delay(300);
  const errors = validateAddress(input);
  const first = Object.entries(errors)[0];
  if (first) return { ok: false, error: first[1]!, field: first[0] };
  const address: Address = {
    id: input.id ?? uid("a_"),
    label: input.label,
    name: sanitize(input.name),
    phone: normalisePhone(input.phone),
    line1: sanitize(input.line1),
    line2: sanitize(input.line2),
    landmark: input.landmark ? sanitize(input.landmark) : undefined,
    city: sanitize(input.city),
    pincode: input.pincode.trim(),
  };
  const user = updateUser(userId, (u) => {
    const exists = u.addresses.some((a) => a.id === address.id);
    return {
      ...u,
      addresses: exists ? u.addresses.map((a) => (a.id === address.id ? address : a)) : [...u.addresses, address],
    };
  });
  return user ? { ok: true, data: address } : { ok: false, error: "Account not found." };
}

export async function deleteAddress(userId: string, addressId: string): Promise<Result<true>> {
  await delay(200);
  updateUser(userId, (u) => ({ ...u, addresses: u.addresses.filter((a) => a.id !== addressId) }));
  return { ok: true, data: true };
}
