import Image from "next/image";
import { IMAGES } from "@/data/images";
import { LINKS } from "@/lib/constants";
import { ButtonLink } from "@/components/shared/Button";
import { InstagramIcon } from "@/components/shared/Icons";
import { Reveal } from "@/components/shared/Reveal";

const TILES = [
  { image: IMAGES.food2, rotate: "-rotate-6", offset: "translate-y-6" },
  { image: IMAGES.storefront, rotate: "rotate-0", offset: "-translate-y-2" },
  { image: IMAGES.food3, rotate: "rotate-6", offset: "translate-y-8" },
];

export function InstagramSection() {
  return (
    <section
      className="grain relative overflow-hidden bg-charcoal py-24 text-cream sm:py-32"
      aria-labelledby="insta-title"
    >
      <div className="container-x grid items-center gap-16 lg:grid-cols-2">
        <Reveal>
          <p className="eyebrow text-gold">{LINKS.instagramHandle}</p>
          <h2 id="insta-title" className="display mt-5 text-[2.6rem] leading-[1.04] sm:text-6xl">
            Follow the <em className="text-gold">Taste of Brotherhood</em>
          </h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-cream/65">
            Fresh plates, new drinks and everyday moments from the cafe — follow along on Instagram.
          </p>
          <div className="mt-10">
            <ButtonLink href={LINKS.instagram} size="lg" icon={<InstagramIcon className="size-5" />}>
              Follow on Instagram
            </ButtonLink>
          </div>
        </Reveal>

        <a
          href={LINKS.instagram}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open Partner's Cafe on Instagram (opens in a new tab)"
          className="group flex justify-center gap-3 py-10 sm:gap-5"
        >
          {TILES.map(({ image, rotate, offset }, i) => (
            <Reveal key={image.alt} delay={i * 0.1} className={`w-1/3 max-w-52 ${offset}`}>
              <div
                className={`relative aspect-[4/5] overflow-hidden rounded-[1.5rem] ring-1 ring-cream/15 transition-transform duration-700 ease-premium group-hover:rotate-0 ${rotate}`}
              >
                <Image
                  src={image.src}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 200px, 30vw"
                  placeholder="blur"
                  className="object-cover"
                />
              </div>
            </Reveal>
          ))}
        </a>
      </div>
    </section>
  );
}
