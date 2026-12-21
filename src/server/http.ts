import "server-only";
import { unstable_rethrow } from "next/navigation";
import { DatabaseNotConfigured, run, selectOne } from "@/server/db";
import { env } from "@/server/env";

/** Every API response is { ok: true, data } or { ok: false, error, field? }, like the old services. */
export function ok<T>(data: T, init?: ResponseInit) {
  return Response.json({ ok: true, data }, { ...init, headers: { "Cache-Control": "no-store", ...init?.headers } });
}

export function fail(error: string, status = 400, field?: string) {
  return Response.json(
    { ok: false, error, ...(field ? { field } : {}) },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

/** Thrown inside a handler to stop with an error response. */
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public field?: string,
  ) {
    super(message);
  }
}

export const unauthorized = () => new HttpError(401, "Please log in again.");

type Handler<C> = (req: Request, ctx: C) => Promise<Response>;

/**
 * Wraps a route handler: blocks cross-site form posts, and turns thrown errors
 * into clean JSON so no stack traces or SQL reach the browser.
 */
export function route<C = unknown>(handler: Handler<C>): Handler<C> {
  return async (req, ctx) => {
    try {
      if (req.method !== "GET" && req.method !== "HEAD" && !isSameOrigin(req))
        return fail("This request was blocked for safety. Please reload the page and try again.", 403);
      return await handler(req, ctx);
    } catch (e) {
      unstable_rethrow(e); // let redirect() and other Next.js signals through
      if (e instanceof HttpError) return fail(e.message, e.status, e.field);
      if (e instanceof DatabaseNotConfigured) {
        console.error(e.message);
        return fail("The shop isn't connected to its database yet.", 503);
      }
      console.error("[api]", req.method, new URL(req.url).pathname, e);
      return fail("Something went wrong on our side. Please try again in a moment.", 500);
    }
  };
}

/** Host the visitor's browser used, even behind Hostinger's / Vercel's proxy. */
export function requestHost(req: Request) {
  return (req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? new URL(req.url).host).split(",")[0].trim();
}

/** Public origin of the site, e.g. https://partnerscafe.in */
export function siteOrigin(req: Request) {
  if (env.appUrl) return env.appUrl;
  const proto = (req.headers.get("x-forwarded-proto") ?? new URL(req.url).protocol.replace(":", "")).split(",")[0];
  return `${proto.trim()}://${requestHost(req)}`;
}

function isSameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (origin) {
    try {
      const host = new URL(origin).host;
      return host === requestHost(req) || (env.appUrl ? host === new URL(env.appUrl).host : false);
    } catch {
      return false;
    }
  }
  const site = req.headers.get("sec-fetch-site");
  return site === null || site === "same-origin" || site === "none";
}

/** Reads a JSON body (default limit 64 KB). */
export async function readJson<T>(req: Request, maxBytes = 64 * 1024): Promise<T> {
  const text = await req.text();
  if (text.length > maxBytes) throw new HttpError(413, "That request is too large.");
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new HttpError(400, "The request couldn't be read.");
  }
}

export function clientIp(req: Request) {
  return (req.headers.get("x-forwarded-for")?.split(",")[0] ?? req.headers.get("x-real-ip") ?? "local").trim();
}

/**
 * Allows `max` hits per `windowSeconds` for a bucket such as "login:1.2.3.4".
 * Throws a 429 error once the limit is passed.
 */
export async function rateLimit(bucket: string, max: number, windowSeconds: number) {
  const now = new Date();
  const windowStart = new Date(now.getTime() - windowSeconds * 1000);
  const key = bucket.slice(0, 190);
  await run(
    `INSERT INTO rate_limits (bucket, hits, window_start) VALUES (?, 1, ?)
     ON DUPLICATE KEY UPDATE
       hits = IF(window_start < ?, 1, hits + 1),
       window_start = IF(window_start < ?, VALUES(window_start), window_start)`,
    [key, now, windowStart, windowStart],
  );
  const row = await selectOne<{ hits: number }>("SELECT hits FROM rate_limits WHERE bucket = ?", [key]);
  if ((row?.hits ?? 0) > max) {
    throw new HttpError(429, `Too many attempts. Please wait ${Math.ceil(windowSeconds / 60)} minutes and try again.`);
  }
}
