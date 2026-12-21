import { connection } from "next/server";
import { redirect } from "next/navigation";
import { features } from "@/server/env";
import { route } from "@/server/http";
import { googleStart } from "@/server/google";

/** Sends the visitor to Google's sign-in page. */
export const GET = route(async (req) => {
  await connection();
  if (!features.google) redirect("/login?error=google_off");
  const url = await googleStart(req);
  redirect(url);
});
