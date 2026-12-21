import "server-only";
import { run, select, selectOne } from "@/server/db";
import { newId } from "@/server/crypto";
import type { Address, User } from "@/types/shop";

type UserRow = {
  id: string;
  name: string;
  email: string;
  email_verified: number;
  phone: string | null;
  password_hash: string | null;
  google_id: string | null;
  avatar_url: string | null;
  created_at: Date;
};

type AddressRow = Omit<Address, "landmark"> & { user_id: string; landmark: string | null };

const toAddress = (r: AddressRow): Address => ({
  id: r.id,
  label: r.label,
  name: r.name,
  phone: r.phone,
  line1: r.line1,
  line2: r.line2,
  landmark: r.landmark ?? undefined,
  city: r.city,
  pincode: r.pincode,
});

function toUser(r: UserRow, addresses: Address[]): User {
  return {
    id: r.id,
    name: r.name,
    email: r.email,
    phone: r.phone ?? "",
    createdAt: r.created_at.toISOString(),
    addresses,
    hasPassword: Boolean(r.password_hash),
    google: Boolean(r.google_id),
    avatarUrl: r.avatar_url ?? undefined,
  };
}

export async function findUserRow(where: "id" | "email" | "google_id", value: string) {
  return selectOne<UserRow>(`SELECT * FROM users WHERE ${where} = ?`, [value]);
}

export async function getUser(id: string): Promise<User | null> {
  const row = await findUserRow("id", id);
  if (!row) return null;
  const addresses = await select<AddressRow>("SELECT * FROM addresses WHERE user_id = ? ORDER BY created_at", [id]);
  return toUser(row, addresses.map(toAddress));
}

export async function createUser(input: {
  name: string;
  email: string;
  phone?: string;
  passwordHash?: string;
  emailVerified: boolean;
  googleId?: string;
  avatarUrl?: string;
}) {
  const id = newId("u_");
  await run(
    `INSERT INTO users (id, name, email, email_verified, phone, password_hash, google_id, avatar_url, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      input.name,
      input.email,
      input.emailVerified ? 1 : 0,
      input.phone || null,
      input.passwordHash ?? null,
      input.googleId ?? null,
      input.avatarUrl ?? null,
      new Date(),
    ],
  );
  return id;
}

export async function updateUser(
  id: string,
  patch: Partial<{
    name: string;
    phone: string | null;
    password_hash: string | null;
    google_id: string;
    email_verified: number;
    avatar_url: string | null;
  }>,
) {
  const keys = Object.keys(patch) as Array<keyof typeof patch>;
  if (!keys.length) return;
  await run(`UPDATE users SET ${keys.map((k) => `${k} = ?`).join(", ")} WHERE id = ?`, [
    ...keys.map((k) => patch[k] ?? null),
    id,
  ]);
}

export async function saveAddress(userId: string, a: Address) {
  const existing = await selectOne<{ user_id: string }>("SELECT user_id FROM addresses WHERE id = ?", [a.id]);
  if (existing && existing.user_id !== userId) return false;
  if (existing) {
    await run(
      `UPDATE addresses SET label=?, name=?, phone=?, line1=?, line2=?, landmark=?, city=?, pincode=?
       WHERE id = ? AND user_id = ?`,
      [a.label, a.name, a.phone, a.line1, a.line2, a.landmark ?? null, a.city, a.pincode, a.id, userId],
    );
  } else {
    const count = await selectOne<{ n: number }>("SELECT COUNT(*) AS n FROM addresses WHERE user_id = ?", [userId]);
    if ((count?.n ?? 0) >= 10) return false;
    await run(
      `INSERT INTO addresses (id, user_id, label, name, phone, line1, line2, landmark, city, pincode, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [a.id, userId, a.label, a.name, a.phone, a.line1, a.line2, a.landmark ?? null, a.city, a.pincode, new Date()],
    );
  }
  return true;
}

export async function deleteAddress(userId: string, addressId: string) {
  await run("DELETE FROM addresses WHERE id = ? AND user_id = ?", [addressId, userId]);
}

/** Customers for the admin panel (no password data). */
export async function listCustomers(): Promise<User[]> {
  const rows = await select<UserRow>("SELECT * FROM users ORDER BY created_at DESC LIMIT 2000");
  return rows.map((r) => toUser(r, []));
}
