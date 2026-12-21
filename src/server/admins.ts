import "server-only";
import { run, selectOne } from "@/server/db";
import type { AdminAccount } from "@/types/shop";

type AdminRow = { id: string; name: string; email: string; password_hash: string; created_at: Date };

const toAdmin = (r: AdminRow): AdminAccount => ({
  id: r.id,
  name: r.name,
  email: r.email,
  createdAt: r.created_at.toISOString(),
});

export async function hasOwner() {
  return Boolean(await selectOne("SELECT id FROM admins LIMIT 1"));
}

export async function findAdminByEmail(email: string) {
  return selectOne<AdminRow>("SELECT * FROM admins WHERE email = ?", [email]);
}

export async function getAdmin(id: string) {
  const row = await selectOne<AdminRow>("SELECT * FROM admins WHERE id = ?", [id]);
  return row ? toAdmin(row) : null;
}

export async function getAdminRow(id: string) {
  return selectOne<AdminRow>("SELECT * FROM admins WHERE id = ?", [id]);
}

export async function insertAdmin(a: { id: string; name: string; email: string; passwordHash: string }) {
  await run("INSERT INTO admins (id, name, email, password_hash, created_at) VALUES (?, ?, ?, ?, ?)", [
    a.id,
    a.name,
    a.email,
    a.passwordHash,
    new Date(),
  ]);
}

export async function setAdminPassword(id: string, passwordHash: string) {
  await run("UPDATE admins SET password_hash = ? WHERE id = ?", [passwordHash, id]);
}
