import Image from "next/image";
import { IMAGES } from "@/data/images";
import { cn } from "@/lib/utils";
import { ButtonLink } from "@/components/shared/Button";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Reveal } from "@/components/shared/Reveal";

const TILES = [
  { image: IMAGES.interiorEvening, className: "col-span-2 row-span-2 md:col-span-2" },
  { image: IMAGES.friesAndCoffee, className: "row-span-2" },
  { image: IMAGES.sandwiches, className: "" },
  { image: IMAGES.storefrontDay, className: "" },
];

export function GalleryPreview() {
  return (
    <section className="bg-cream py-24 sm:py-32" aria-labelledby="gallery-title">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Gallery"
            title={
              <span id="gallery-title">
                Moments from <em className="text-rose">our tables</em>
              </span>
            }
          />
          <Reveal>
            <ButtonLink href="/gallery" variant="dark">
              View Full Gallery
            </ButtonLink>
          </Reveal>
        </div>

        <div className="mt-14 grid auto-rows-[11rem] grid-cols-2 gap-4 sm:auto-rows-[14rem] md:grid-cols-4 lg:auto-rows-[17rem]">
          {TILES.map(({ image, className }, i) => (
            <Reveal
              key={image.alt}
              delay={i * 0.08}
              className={cn("group relative overflow-hidden rounded-[1.75rem]", className)}
            >
              <Image
                src={image.src}
                alt={image.alt}
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                placeholder="blur"
                className="object-cover transition-transform duration-[1.4s] ease-premium group-hover:scale-105"
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              />
              <span className="absolute bottom-5 left-5 translate-y-2 font-display text-xl text-cream opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                {image.caption}
              </span>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
