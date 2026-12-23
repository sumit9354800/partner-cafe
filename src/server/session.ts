import "server-only";
import { cookies } from "next/headers";
import { run, selectOne } from "@/server/db";
import { env } from "@/server/env";
import { newToken, sha256 } from "@/server/crypto";
import { HttpError, unauthorized } from "@/server/http";

/**
 * Login sessions. The browser keeps a random token in an httpOnly cookie
 * (JavaScript can't read it); the database keeps only its SHA-256.
 */

type Kind = "user" | "admin";

const COOKIE: Record<Kind, string> = { user: "pc_session", admin: "pc_admin" };
const DAYS: Record<Kind, number> = { user: 30, admin: 7 };

export async function startSession(kind: Kind, subjectId: string) {
  const token = newToken();
  const now = new Date();
  const expires = new Date(now.getTime() + DAYS[kind] * 86_400_000);
  await run("INSERT INTO sessions (token_hash, kind, subject_id, created_at, expires_at) VALUES (?, ?, ?, ?, ?)", [
    sha256(token),
    kind,
    subjectId,
    now,
    expires,
  ]);
  // Clear out old sessions now and then
  if (Math.random() < 0.05) await run("DELETE FROM sessions WHERE expires_at < ?", [now]);
  (await cookies()).set(COOKIE[kind], token, {
    httpOnly: true,
    secure: env.secureCookies,
    sameSite: "lax",
    path: "/",
    expires,
  });
}

/** The id of whoever is logged in (user or admin), or null. */
export async function sessionSubject(kind: Kind): Promise<string | null> {
  const token = (await cookies()).get(COOKIE[kind])?.value;
  if (!token || token.length > 100) return null;
  // Customers count as logged in only once their email is verified
  const row = await selectOne<{ subject_id: string }>(
    kind === "user"
      ? `SELECT s.subject_id FROM sessions s JOIN users u ON u.id = s.subject_id
         WHERE s.token_hash = ? AND s.kind = ? AND s.expires_at > ? AND u.email_verified = 1`
      : "SELECT subject_id FROM sessions WHERE token_hash = ? AND kind = ? AND expires_at > ?",
    [sha256(token), kind, new Date()],
  );
  return row?.subject_id ?? null;
}

export async function endSession(kind: Kind) {
  const jar = await cookies();
  const token = jar.get(COOKIE[kind])?.value;
  if (token) await run("DELETE FROM sessions WHERE token_hash = ?", [sha256(token)]);
  jar.delete(COOKIE[kind]);
}

/** Logs a user or admin out everywhere except (optionally) this browser. */
export async function endOtherSessions(kind: Kind, subjectId: string, keepCurrent = true) {
  const token = keepCurrent ? (await cookies()).get(COOKIE[kind])?.value : undefined;
  await run("DELETE FROM sessions WHERE kind = ? AND subject_id = ? AND token_hash <> ?", [
    kind,
    subjectId,
    token ? sha256(token) : "",
  ]);
}

export async function requireUserId() {
  const id = await sessionSubject("user");
  if (!id) throw unauthorized();
  return id;
}

export async function requireAdminId() {
  const id = await sessionSubject("admin");
  if (!id) throw new HttpError(401, "Please log in to the admin panel again.");
  // The admin may have been removed since logging in
  const exists = await selectOne("SELECT id FROM admins WHERE id = ?", [id]);
  if (!exists) throw new HttpError(401, "Please log in to the admin panel again.");
  return id;
}
