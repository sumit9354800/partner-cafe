import Image from "next/image";
import { IMAGES } from "@/data/images";
import { SITE } from "@/lib/constants";
import { ButtonLink } from "@/components/shared/Button";
import { Reveal } from "@/components/shared/Reveal";
import { ParallaxImage } from "@/components/shared/ParallaxImage";

const PILLARS = [
  { title: "Food", text: "Momos, rolls, pizza and platters made to share." },
  { title: "Drinks", text: "Cold coffees, shakes and virgin mojitos." },
  { title: "Vibes", text: "A warm table for friends and family." },
];

export function BrandIntro() {
  return (
    <section className="relative overflow-hidden bg-cream py-24 sm:py-32" aria-labelledby="intro-title">
      <div className="container-x grid items-center gap-16 lg:grid-cols-12 lg:gap-12">
        <Reveal className="relative lg:col-span-5">
          <ParallaxImage
            image={IMAGES.storefront}
            sizes="(min-width: 1024px) 440px, 90vw"
            strength={30}
            className="aspect-[3/4] rounded-[2rem] shadow-[0_40px_80px_-40px_rgba(33,30,29,0.55)]"
          />
          <div className="absolute -right-4 -bottom-8 rounded-[1.75rem] bg-charcoal p-3 shadow-2xl sm:-right-10">
            <Image
              src={IMAGES.logo.src}
              alt={IMAGES.logo.alt}
              sizes="144px"
              className="size-28 rounded-2xl sm:size-36"
            />
          </div>
        </Reveal>

        <div className="lg:col-span-6 lg:col-start-7">
          <Reveal>
            <p className="eyebrow text-gold-700">Welcome to {SITE.name}</p>
            <h2 id="intro-title" className="display mt-5 text-[2.6rem] leading-[1.04] sm:text-6xl">
              More Than Just <em className="text-rose">a Cafe</em>
            </h2>
            <p className="mt-7 text-lg leading-relaxed text-charcoal/70">
              At Partner&apos;s Cafe, we believe that great food brings people closer. Our cafe is a place where friends
              connect, families enjoy, and every meal becomes a memorable experience.
            </p>
          </Reveal>

          <ul className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-charcoal/10 bg-charcoal/10 sm:grid-cols-3">
            {PILLARS.map((p, i) => (
              <Reveal as="li" key={p.title} delay={0.1 * i} className="bg-cream p-6">
                <p className="font-display text-2xl">
                  <span className="mr-2 text-sm text-gold-700">0{i + 1}</span>
                  {p.title}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-charcoal/60">{p.text}</p>
              </Reveal>
            ))}
          </ul>

          <Reveal className="mt-10" delay={0.2}>
            <ButtonLink href="/about" variant="outline-dark">
              Read our story
            </ButtonLink>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
