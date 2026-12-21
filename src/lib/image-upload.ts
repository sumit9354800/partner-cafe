import type { Photo } from "@/types/shop";

const MAX_BYTES = 12 * 1024 * 1024;

function canvasFor(img: CanvasImageSource, w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  c.getContext("2d")!.drawImage(img, 0, 0, w, h);
  return c;
}

/**
 * Shrinks an uploaded photo (max 900px, WebP ~80%) so it fits in browser
 * storage, and makes a tiny blurred preview. With a backend, upload the file
 * to storage instead and keep only its URL.
 */
export async function compressPhoto(file: File): Promise<Photo> {
  if (!file.type.startsWith("image/")) throw new Error("Please choose an image file (JPG, PNG or WebP).");
  if (file.size > MAX_BYTES) throw new Error("That image is over 12 MB. Please choose a smaller one.");
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 900 / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const main = canvasFor(bitmap, w, h);
  let data = main.toDataURL("image/webp", 0.8);
  if (!data.startsWith("data:image/webp")) data = main.toDataURL("image/jpeg", 0.82);
  const blur = canvasFor(bitmap, 12, Math.max(1, Math.round((12 * h) / w))).toDataURL("image/jpeg", 0.5);
  bitmap.close();
  return { data, width: w, height: h, blur };
}

/** Rough size of a stored photo in KB, for the "storage" hint. */
export function photoKB(p?: Photo) {
  return p && "data" in p ? Math.round((p.data.length * 3) / 4 / 1024) : 0;
}
