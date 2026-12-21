import { connection } from "next/server";
import { route } from "@/server/http";
import { getPhoto } from "@/server/catalog";

/** Serves a menu photo uploaded from the admin panel. Photo ids never change, so browsers may cache them for good. */
export const GET = route<{ params: Promise<{ id: string }> }>(async (_req, { params }) => {
  await connection();
  const { id } = await params;
  const photo = /^[\w-]{1,40}$/.test(id) ? await getPhoto(id) : undefined;
  if (!photo) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(photo.bytes), {
    headers: {
      "Content-Type": photo.mime,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
});
