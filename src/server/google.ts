import "server-only";
import { cookies } from "next/headers";
import { env } from "@/server/env";
import { newToken, pkceChallenge, safeEqual } from "@/server/crypto";
import { createUser, findUserRow, updateUser } from "@/server/users";
import { endOtherSessions, startSession } from "@/server/session";
import { siteOrigin } from "@/server/http";

/**
 * "Continue with Google" using Google's standard OAuth 2.0 / OpenID Connect
 * sign-in (free). Only the person's name, email and profile photo are asked for.
 */

const AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const COOKIE = "pc_oauth";

/** Only same-site paths like "/checkout" are allowed as the page to return to. */
export function safeNext(next: string | null | undefined) {
  return next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\")
    ? next.slice(0, 200)
    : "/menu";
}

const redirectUri = (req: Request) => `${siteOrigin(req)}/api/auth/google/callback`;

export async function googleStart(req: Request) {
  const state = newToken();
  const verifier = newToken();
  const next = safeNext(new URL(req.url).searchParams.get("next"));
  (await cookies()).set(COOKIE, [state, verifier, Buffer.from(next).toString("base64url")].join("."), {
    httpOnly: true,
    secure: env.secureCookies,
    sameSite: "lax",
    path: "/api/auth/google",
    maxAge: 600,
  });
  const params = new URLSearchParams({
    client_id: env.google.clientId!,
    redirect_uri: redirectUri(req),
    response_type: "code",
    scope: "openid email profile",
    state,
    code_challenge: pkceChallenge(verifier),
    code_challenge_method: "S256",
    prompt: "select_account",
  });
  return `${AUTH_URL}?${params}`;
}

type IdToken = {
  iss: string;
  aud: string;
  sub: string;
  exp: number;
  email?: string;
  email_verified?: boolean | string;
  name?: string;
  picture?: string;
};

export class GoogleLoginError extends Error {}

/** Finishes the Google sign-in: checks the reply, finds or creates the account, starts a session. Returns where to go next. */
export async function googleFinish(req: Request): Promise<string> {
  const url = new URL(req.url);
  const jar = await cookies();
  const saved = jar.get(COOKIE)?.value ?? "";
  jar.delete({ name: COOKIE, path: "/api/auth/google" });
  if (url.searchParams.get("error")) throw new GoogleLoginError("cancelled");

  const [state, verifier, nextB64] = saved.split(".");
  const returned = url.searchParams.get("state") ?? "";
  const code = url.searchParams.get("code");
  if (!state || !verifier || !code || !safeEqual(state, returned)) throw new GoogleLoginError("expired");
  const next = safeNext(Buffer.from(nextB64 ?? "", "base64url").toString());

  // Exchange the one-time code for the ID token (direct server-to-Google HTTPS call)
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: env.google.clientId!,
      client_secret: env.google.clientSecret!,
      redirect_uri: redirectUri(req),
      grant_type: "authorization_code",
      code_verifier: verifier,
    }),
    cache: "no-store",
  });
  const body = (await res.json().catch(() => ({}))) as { id_token?: string; error?: string };
  if (!res.ok || !body.id_token) {
    console.error("[google] token exchange failed", res.status, body.error);
    throw new GoogleLoginError("failed");
  }

  // The token came straight from Google over HTTPS, so its contents can be trusted
  // once the issuer, audience and expiry are right (OpenID Connect Core §3.1.3.7).
  let claims: IdToken;
  try {
    claims = JSON.parse(Buffer.from(body.id_token.split(".")[1], "base64url").toString()) as IdToken;
  } catch {
    throw new GoogleLoginError("failed");
  }
  const verified = claims.email_verified === true || claims.email_verified === "true";
  if (
    !["accounts.google.com", "https://accounts.google.com"].includes(claims.iss) ||
    claims.aud !== env.google.clientId ||
    claims.exp * 1000 < Date.now() ||
    !claims.sub ||
    !claims.email ||
    !verified
  )
    throw new GoogleLoginError("failed");

  const email = claims.email.toLowerCase();
  const name = (claims.name ?? email.split("@")[0]).replace(/[<>]/g, "").trim().slice(0, 80) || "Guest";
  const avatar = claims.picture?.startsWith("https://") ? claims.picture.slice(0, 500) : null;

  let userId: string;
  const byGoogle = await findUserRow("google_id", claims.sub);
  if (byGoogle) {
    userId = byGoogle.id;
  } else {
    const byEmail = await findUserRow("email", email);
    if (byEmail) {
      userId = byEmail.id;
      // Someone may have signed up earlier with this email without owning it.
      // Google has now proved ownership, so drop that unverified password and its sessions.
      const takeover = !byEmail.email_verified && byEmail.password_hash;
      await updateUser(userId, {
        google_id: claims.sub,
        email_verified: 1,
        avatar_url: byEmail.avatar_url ?? avatar,
        ...(takeover ? { password_hash: null } : {}),
      });
      if (takeover) await endOtherSessions("user", userId, false);
    } else {
      userId = await createUser({
        name,
        email,
        emailVerified: true,
        googleId: claims.sub,
        avatarUrl: avatar ?? undefined,
      });
    }
  }
  await startSession("user", userId);
  return next;
}
