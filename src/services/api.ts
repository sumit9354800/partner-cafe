import type { Result } from "@/types/shop";

export type ApiResult<T> = Result<T> & { status?: number };

/**
 * Calls the site's own API (/api/...). Always resolves to a Result, so callers
 * show `error` instead of crashing when the network or server fails.
 */
export async function api<T>(
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
  url: string,
  body?: unknown,
): Promise<ApiResult<T>> {
  try {
    const res = await fetch(url, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: "same-origin",
      cache: "no-store",
    });
    const json = (await res.json().catch(() => null)) as Result<T> | null;
    if (!json)
      return { ok: false, error: "The server sent an unexpected reply. Please try again.", status: res.status };
    return { ...json, status: res.status };
  } catch {
    return { ok: false, error: "Couldn't reach the server. Check your internet connection and try again.", status: 0 };
  }
}
