"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { ASSET_CHOICES, resolvePhoto } from "@/lib/catalog";
import { compressPhoto, photoKB } from "@/lib/image-upload";
import { cn } from "@/lib/utils";
import type { Photo } from "@/types/shop";

/** Upload a photo, pick one from the site's photos, or remove it. */
export function PhotoField({ value, onChange, alt }: { value?: Photo; onChange: (p?: Photo) => void; alt: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [library, setLibrary] = useState(false);
  const image = resolvePhoto(value, alt);

  const upload = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    setError(undefined);
    try {
      onChange(await compressPhoto(file));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't use that image.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  return (
    <div>
      <div className="flex items-start gap-4">
        <div className="relative size-28 shrink-0 overflow-hidden rounded-2xl border border-line bg-elevated">
          {image ? (
            <Image
              src={image.src}
              alt=""
              fill
              sizes="112px"
              className="object-cover"
              style={{ objectPosition: image.position }}
            />
          ) : (
            <span className="flex h-full items-center justify-center text-xs text-muted">No photo</span>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => input.current?.click()}
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-xl bg-coral px-4 py-2.5 text-sm font-bold text-white hover:bg-coral-600 disabled:opacity-60"
          >
            {busy ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <ImagePlus className="size-4" aria-hidden="true" />
            )}
            Upload photo
          </button>
          <button
            type="button"
            onClick={() => setLibrary((v) => !v)}
            className="rounded-xl border border-line px-4 py-2.5 text-sm font-semibold hover:border-coral"
          >
            Choose from site photos
          </button>
          {value && (
            <button
              type="button"
              onClick={() => onChange(undefined)}
              className="inline-flex items-center gap-2 px-1 text-sm font-semibold text-nonveg"
            >
              <Trash2 className="size-4" aria-hidden="true" /> Remove
            </button>
          )}
          <input
            ref={input}
            type="file"
            accept="image/*"
            className="sr-only"
            tabIndex={-1}
            onChange={(e) => upload(e.target.files?.[0])}
          />
        </div>
      </div>
      {value && "data" in value && <p className="mt-2 text-xs text-muted">Compressed to about {photoKB(value)} KB.</p>}
      {error && <p className="mt-2 text-sm text-coral-300">{error}</p>}
      {library && (
        <ul className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-6">
          {ASSET_CHOICES.map(({ key, image: img }) => {
            const selected = value && "asset" in value && value.asset === key;
            return (
              <li key={key}>
                <button
                  type="button"
                  onClick={() => {
                    onChange({ asset: key });
                    setLibrary(false);
                  }}
                  aria-label={`Use photo: ${img.alt}`}
                  aria-pressed={!!selected}
                  className={cn(
                    "relative block aspect-square w-full overflow-hidden rounded-xl border-2",
                    selected ? "border-coral" : "border-transparent hover:border-line",
                  )}
                >
                  <Image src={img.src} alt="" fill sizes="96px" className="object-cover" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
