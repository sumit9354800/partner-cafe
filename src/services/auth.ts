import { api } from "@/services/api";
import { meStore, myOrdersStore } from "@/services/stores";
import type { Address, Result, User } from "@/types/shop";

/**
 * Customer account actions. Each calls the API and, on success, updates the
 * shared copy of the account so every screen sees the change at once.
 */

async function withUser(res: Result<User | null>) {
  if (res.ok) {
    meStore.setData(res.data);
    void myOrdersStore.refresh();
  }
  return res as Result<User>;
}

/** Starts sign-up. The account works only after the emailed 6-digit code is entered (verifyEmail). */
export async function register(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
  website?: string;
}): Promise<Result<{ needsVerification: true; email: string }>> {
  return api<{ needsVerification: true; email: string }>("POST", "/api/auth/register", input);
}

/** Checks the emailed code; on success the customer is logged in. */
export async function verifyEmail(email: string, code: string): Promise<Result<User>> {
  return withUser(await api<User>("POST", "/api/auth/verify", { email, code }));
}

export async function resendCode(email: string): Promise<Result<true>> {
  return api<true>("POST", "/api/auth/resend", { email });
}

export async function login(input: { email: string; password: string }): Promise<Result<User>> {
  return withUser(await api<User>("POST", "/api/auth/login", input));
}

/** Link that starts Google sign-in and comes back to `next` (a full page load, not client navigation). */
export function googleLoginUrl(next = "/menu") {
  return `/api/auth/google?next=${encodeURIComponent(next)}`;
}

export async function logout() {
  await api("POST", "/api/auth/logout");
  meStore.setData(null);
  myOrdersStore.setData([]);
}

export async function updateProfile(_userId: string, input: { name: string; phone: string }): Promise<Result<User>> {
  return withUser(await api<User>("PATCH", "/api/account", input));
}

export async function changePassword(_userId: string, input: { current: string; next: string }): Promise<Result<true>> {
  const res = await api<true>("POST", "/api/account/password", input);
  if (res.ok) meStore.setData((u) => (u ? { ...u, hasPassword: true } : u));
  return res;
}

export async function saveAddress(
  _userId: string,
  input: Omit<Address, "id"> & { id?: string },
): Promise<Result<Address>> {
  const res = await api<Address>("POST", "/api/account/addresses", input);
  if (res.ok) {
    const address = res.data;
    meStore.setData((u) =>
      u
        ? {
            ...u,
            addresses: u.addresses.some((a) => a.id === address.id)
              ? u.addresses.map((a) => (a.id === address.id ? address : a))
              : [...u.addresses, address],
          }
        : u,
    );
  }
  return res;
}

export async function deleteAddress(_userId: string, addressId: string): Promise<Result<true>> {
  const res = await api<true>("DELETE", `/api/account/addresses/${encodeURIComponent(addressId)}`);
  if (res.ok) meStore.setData((u) => (u ? { ...u, addresses: u.addresses.filter((a) => a.id !== addressId) } : u));
  return res;
}
