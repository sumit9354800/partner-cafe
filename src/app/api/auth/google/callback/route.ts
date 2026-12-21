import { connection } from "next/server";
import { redirect, unstable_rethrow } from "next/navigation";
import { features } from "@/server/env";
import { clientIp, rateLimit, route } from "@/server/http";
import { GoogleLoginError, googleFinish } from "@/server/google";

/** Google sends the visitor back here after they pick their account. */
export const GET = route(async (req) => {
  await connection();
  if (!features.google) redirect("/login?error=google_off");
  let next: string;
  try {
    await rateLimit(`google:${clientIp(req)}`, 30, 900);
    next = await googleFinish(req);
  } catch (e) {
    unstable_rethrow(e);
    if (!(e instanceof GoogleLoginError)) console.error("[google]", e);
    redirect(`/login?error=google_${e instanceof GoogleLoginError ? e.message : "failed"}`);
  }
  redirect(next);
});
