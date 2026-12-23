import "server-only";
import { randomInt } from "node:crypto";
import { run, selectOne } from "@/server/db";
import { safeEqual, sha256 } from "@/server/crypto";
import { HttpError } from "@/server/http";
import { flushOutbox, queueEmail } from "@/server/mail";
import { findUserRow, updateUser } from "@/server/users";

/**
 * Email verification for accounts made with the email form. A 6-digit code is
 * emailed; the account works only after the code is entered, which proves the
 * person owns that inbox (bots and made-up emails never get in).
 * Google sign-ins don't need this — Google has already verified the email.
 */

const CODE_MINUTES = 10;
const MAX_ATTEMPTS = 5;
/** Minimum gap between two codes for the same account. */
export const RESEND_SECONDS = 60;

type CodeRow = { code_hash: string; attempts: number; expires_at: Date; sent_at: Date };

const hashCode = (userId: string, code: string) => sha256(`${userId}:${code}`);

function codeEmail(name: string, code: string) {
  const first = name.split(" ")[0] || "there";
  return {
    subject: `${code} is your Partner's Cafe code`,
    html: `<!doctype html><html><body style="margin:0;background:#f6ede3;font-family:Arial,Helvetica,sans-serif;color:#1c1a1b">
<table width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px"><tr><td align="center">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#fff;border-radius:14px;overflow:hidden">
<tr><td style="background:#1c1a1b;padding:18px 24px;color:#f6ede3;font-size:20px;font-weight:700">Partner's Cafe</td></tr>
<tr><td style="padding:24px">
<p style="margin:0 0 12px">Hi ${first.replace(/[<>&"']/g, "")},</p>
<p style="margin:0 0 16px;line-height:1.5">Enter this code on the website to confirm your email and finish creating your account:</p>
<p style="margin:0 0 16px;font-size:34px;font-weight:700;letter-spacing:8px;color:#ec4560">${code}</p>
<p style="margin:0;color:#7a7476;font-size:13px;line-height:1.5">The code works for ${CODE_MINUTES} minutes. If you didn't try to sign up at Partner's Cafe, you can ignore this email.</p>
</td></tr></table></td></tr></table></body></html>`,
    text: `Hi ${first},\n\nYour Partner's Cafe code is ${code}\n\nEnter it on the website to confirm your email. It works for ${CODE_MINUTES} minutes.\nIf you didn't try to sign up, ignore this email.`,
  };
}

/** Emails a fresh code (replacing any earlier one). Quietly skips if one was sent less than a minute ago. */
export async function sendVerificationCode(user: { id: string; name: string; email: string }) {
  const last = await selectOne<CodeRow>("SELECT * FROM email_codes WHERE user_id = ?", [user.id]);
  if (last && Date.now() - last.sent_at.getTime() < RESEND_SECONDS * 1000) return;
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const now = new Date();
  await run(
    `INSERT INTO email_codes (user_id, code_hash, attempts, expires_at, sent_at) VALUES (?, ?, 0, ?, ?)
     ON DUPLICATE KEY UPDATE code_hash = VALUES(code_hash), attempts = 0, expires_at = VALUES(expires_at), sent_at = VALUES(sent_at)`,
    [user.id, hashCode(user.id, code), new Date(now.getTime() + CODE_MINUTES * 60_000), now],
  );
  await queueEmail({ to: [user.email], ...codeEmail(user.name, code) });
  // Send straight away: the person is waiting for it
  await flushOutbox();
}

/** Checks a code. On success the email is marked verified and the user id is returned. */
export async function verifyCode(email: string, code: string): Promise<string> {
  const user = await findUserRow("email", email);
  if (!user) throw new HttpError(400, "That code isn't right. Please check it or ask for a new one.", "code");
  if (user.email_verified) return user.id; // already done (e.g. clicked twice)
  const row = await selectOne<CodeRow>("SELECT * FROM email_codes WHERE user_id = ?", [user.id]);
  if (!row || row.expires_at.getTime() < Date.now())
    throw new HttpError(400, "This code has expired. Tap “Send a new code”.", "code");
  if (row.attempts >= MAX_ATTEMPTS) throw new HttpError(429, "Too many wrong tries. Tap “Send a new code”.", "code");
  if (!/^\d{6}$/.test(code) || !safeEqual(hashCode(user.id, code), row.code_hash)) {
    await run("UPDATE email_codes SET attempts = attempts + 1 WHERE user_id = ?", [user.id]);
    const left = MAX_ATTEMPTS - row.attempts - 1;
    throw new HttpError(
      400,
      left > 0
        ? `That code isn't right. ${left} ${left === 1 ? "try" : "tries"} left.`
        : "Too many wrong tries. Tap “Send a new code”.",
      "code",
    );
  }
  await run("DELETE FROM email_codes WHERE user_id = ?", [user.id]);
  await updateUser(user.id, { email_verified: 1 });
  return user.id;
}
