import Image from "next/image";
import { IMAGES } from "@/data/images";
import { cn } from "@/lib/utils";
import { ButtonLink } from "@/components/shared/Button";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Reveal } from "@/components/shared/Reveal";

const TILES = [
  { image: IMAGES.storefront, className: "row-span-2 aspect-[3/4] md:aspect-auto" },
  { image: IMAGES.food2, className: "aspect-[4/3]" },
  { image: IMAGES.food3, className: "aspect-[4/3]" },
  { image: IMAGES.food1, className: "md:col-span-2 aspect-[16/8]" },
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

        <div className="mt-14 grid gap-4 md:grid-cols-3 md:grid-rows-[repeat(2,minmax(0,16rem))] lg:grid-rows-[repeat(2,minmax(0,19rem))]">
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
                sizes="(min-width: 768px) 33vw, 100vw"
                placeholder="blur"
                className="object-cover transition-transform duration-[1.4s] ease-premium group-hover:scale-105"
              />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
