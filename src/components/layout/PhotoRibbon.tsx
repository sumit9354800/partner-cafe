import Image from "next/image";
import Link from "next/link";
import { GALLERY, IMAGES } from "@/data/images";
import { LINKS } from "@/lib/constants";
import { InstagramIcon } from "@/components/shared/Icons";

/** Endless strip of cafe photos shown above the footer on every page. */
export function PhotoRibbon() {
  const photos = GALLERY.filter((g) => g.src !== IMAGES.menuCard.src);
  const row = [...photos, ...photos];
  return (
    <section aria-label="Photos from Partner's Cafe" className="relative overflow-hidden bg-charcoal pt-16">
      <div className="container-x mb-8 flex items-center justify-between gap-4 text-cream">
        <p className="font-display text-2xl sm:text-3xl">
          Seen at <em className="text-gold">Partner&apos;s</em>
        </p>
        <a
          href={LINKS.instagram}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm font-semibold text-cream/70 transition-colors hover:text-gold"
        >
          <InstagramIcon className="size-4" /> {LINKS.instagramHandle}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
      <ul className="flex w-max animate-[marquee_60s_linear_infinite] gap-4 hover:[animation-play-state:paused]">
        {row.map((photo, i) => (
          <li key={`${photo.alt}-${i}`} aria-hidden={i >= photos.length ? true : undefined}>
            <Link
              href="/gallery"
              tabIndex={i >= photos.length ? -1 : undefined}
              className="group relative block h-44 w-36 overflow-hidden rounded-[1.25rem] sm:h-56 sm:w-44"
            >
              <Image
                src={photo.src}
                alt={i >= photos.length ? "" : photo.alt}
                fill
                sizes="176px"
                className="object-cover grayscale-[30%] transition-all duration-700 ease-premium group-hover:scale-110 group-hover:grayscale-0"
                style={{ objectPosition: photo.position }}
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
