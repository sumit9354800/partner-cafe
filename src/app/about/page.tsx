import type { Metadata } from "next";
import Image from "next/image";
import { Coffee, CupSoda, Pizza, Soup } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { SiteImage } from "@/types";
import { IMAGES } from "@/data/images";
import { LOCATIONS, SITE } from "@/lib/constants";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/shared/PageHero";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Reveal } from "@/components/shared/Reveal";
import { ButtonLink } from "@/components/shared/Button";
import { BrandArcs } from "@/components/shared/Icons";

export const metadata: Metadata = pageMetadata({
  title: "About Us — Our Story & Philosophy",
  description:
    "Get to know Partner's Cafe, a neighbourhood cafe on Mall Road, Tilak Nagar, New Delhi built around one idea — the Taste of Brotherhood. Your Health Is Our Wealth.",
  path: "/about",
});

const SPACE = [
  { image: IMAGES.interiorGuests, className: "col-span-2 row-span-2" },
  { image: IMAGES.interiorEvening, className: "row-span-2" },
  { image: IMAGES.storefront, className: "" },
  { image: IMAGES.storefrontDay, className: "" },
];

const EXPERIENCE: Array<{ icon: LucideIcon; image: SiteImage; title: string; text: string }> = [
  {
    icon: Soup,
    image: IMAGES.food2,
    title: "Momos, many ways",
    text: "Steam, fried, Afghani, kurkure, crispy gravy — plus a full tandoori line-up.",
  },
  {
    icon: Pizza,
    image: IMAGES.food3,
    title: "Plates to share",
    text: "Pizzas, spring rolls and snack platters for the whole table.",
  },
  {
    icon: Coffee,
    image: IMAGES.coldCoffee,
    title: "Coffee break",
    text: "Hot coffee, hot chocolate and a run of cold coffees and frappes.",
  },
  {
    icon: CupSoda,
    image: IMAGES.friesAndCoffee,
    title: "Cool down",
    text: "Thick shakes and bright, fizzy virgin mojitos.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About us"
        crumb={{ name: "About", path: "/about" }}
        image={IMAGES.interiorEvening}
        title={
          <>
            Brought together <em className="text-gold">by food</em>
          </>
        }
        description="Partner's Cafe has two neighbourhood cafes, in Tilak Nagar and Janakpuri, New Delhi — tables where friends, families and strangers become partners in a good meal."
      />

      {/* 1. Our Story */}
      <section className="bg-cream py-24 sm:py-32" aria-labelledby="story-title">
        <div className="container-x grid items-center gap-16 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <SectionHeading
              eyebrow="Our story"
              title={
                <span id="story-title">
                  A cafe named for <em className="text-rose">partnership</em>
                </span>
              }
            />
            <Reveal className="mt-8 space-y-5 text-lg leading-relaxed text-charcoal/70" delay={0.1}>
              <p>
                The name says it all. Partner&apos;s Cafe was built on a simple idea: the best meals are the ones you
                share — with your friends, your family and the people who feel like both.
              </p>
              <p>
                Here on Mall Road in Tilak Nagar&apos;s Old Market, we&apos;ve made a place to slow down over a plate of
                momos, catch up over cold coffee, and leave a little closer than you came in.
              </p>
            </Reveal>
          </div>
          <Reveal className="relative lg:col-span-5 lg:col-start-8">
            <div className="relative mx-auto aspect-square max-w-md overflow-hidden rounded-[3rem] bg-charcoal ring-1 ring-charcoal/10 shadow-[0_40px_80px_-40px_rgba(33,30,29,0.6)]">
              <Image
                src={IMAGES.logo.src}
                alt={IMAGES.logo.alt}
                sizes="(min-width: 1024px) 420px, 80vw"
                className="size-full object-contain"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* 2. Our Philosophy */}
      <section
        className="grain relative overflow-hidden bg-charcoal py-24 text-cream sm:py-32"
        aria-labelledby="philosophy-title"
      >
        <BrandArcs className="pointer-events-none absolute top-1/2 left-1/2 size-[46rem] -translate-x-1/2 -translate-y-1/2 text-gold/[0.07]" />
        <div className="container-x relative text-center">
          <Reveal>
            <p className="eyebrow justify-center text-gold">Our philosophy</p>
            <h2 id="philosophy-title" className="display mx-auto mt-8 max-w-4xl text-5xl leading-[1.05] sm:text-7xl">
              “{SITE.statement}”
            </h2>
            <p className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-cream/65">
              It&apos;s printed on our sign for a reason. We believe the people we serve matter more than anything else,
              and that good food should leave you feeling good — every time you walk through our doors.
            </p>
          </Reveal>
        </div>
      </section>

      {/* 3. Taste of Brotherhood */}
      <section className="bg-cream-200 py-24 sm:py-32" aria-labelledby="brotherhood-title">
        <div className="container-x grid items-center gap-16 lg:grid-cols-2">
          <Reveal className="relative order-last lg:order-first">
            <div className="grid grid-cols-2 gap-4">
              <div className="relative mt-12 aspect-[3/4] overflow-hidden rounded-[2rem]">
                <Image
                  src={IMAGES.cheesePull.src}
                  alt={IMAGES.cheesePull.alt}
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  placeholder="blur"
                  className="object-cover"
                />
              </div>
              <div className="relative aspect-[3/4] overflow-hidden rounded-[2rem]">
                <Image
                  src={IMAGES.friesAndCoffee.src}
                  alt={IMAGES.friesAndCoffee.alt}
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  placeholder="blur"
                  className="object-cover"
                />
              </div>
            </div>
          </Reveal>
          <div>
            <SectionHeading
              eyebrow="Our tagline"
              title={
                <span id="brotherhood-title">
                  Taste of <em className="text-rose">Brotherhood</em>
                </span>
              }
              description="Brotherhood isn't only about family by blood. It's the friend who saves you the last momo, the group that orders one more round of shakes, the table that always has room for one more. That's the feeling we cook for."
            />
          </div>
        </div>
      </section>

      {/* 4. Our Cafe Experience */}
      <section className="bg-cream py-24 sm:py-32" aria-labelledby="experience-title">
        <div className="container-x">
          <SectionHeading
            align="center"
            eyebrow="The experience"
            title={
              <span id="experience-title">
                Food. Drinks. <em className="text-rose">Vibes.</em>
              </span>
            }
            description="Whether it's a quick bite after work or a long evening with friends, there's something on the table for everyone."
          />
          <ul className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {EXPERIENCE.map(({ icon: Icon, title, text, image }, i) => (
              <Reveal
                as="li"
                key={title}
                delay={i * 0.08}
                className="group overflow-hidden rounded-[2rem] border border-charcoal/10 bg-white transition-all duration-700 ease-premium hover:-translate-y-1.5 hover:shadow-[0_30px_60px_-35px_rgba(33,30,29,0.6)]"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                    placeholder="blur"
                    className="object-cover transition-transform duration-[1.2s] ease-premium group-hover:scale-110"
                    style={{ objectPosition: image.position }}
                  />
                  <span className="absolute bottom-3 left-3 flex size-11 items-center justify-center rounded-full bg-cream text-gold-700 shadow-lg transition-colors duration-500 group-hover:bg-gold group-hover:text-charcoal">
                    <Icon className="size-5" strokeWidth={1.5} aria-hidden="true" />
                  </span>
                </div>
                <div className="p-6">
                  <h3 className="font-display text-2xl">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal/60">{text}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* 5. Interior & exterior */}
      <section className="bg-cream pb-24 sm:pb-32" aria-labelledby="space-title">
        <div className="container-x">
          <div className="grid items-end gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <SectionHeading
                eyebrow="Our space"
                title={
                  <span id="space-title">
                    Find the <em className="text-rose">glowing sign</em> on Mall Road
                  </span>
                }
                description="Look for the lit-up Partner's Cafe sign in Old Market, Central Market. Inside: arched mirrors with warm lights, long benches and plenty of room for your crew. Closer to Janakpuri West? Our second outlet near Surajmal College is ready for you too."
              />
            </div>
            <Reveal className="lg:col-span-5 lg:col-start-8" delay={0.1}>
              <ul className="space-y-3 text-sm leading-relaxed text-charcoal/65">
                {LOCATIONS.map((loc) => (
                  <li key={loc.id}>
                    <span className="font-semibold text-charcoal">{loc.name}:</span> {loc.full.replace(/, India$/, "")}
                  </li>
                ))}
              </ul>
              <div className="mt-6">
                <ButtonLink href="/contact#outlets" variant="outline-dark">
                  Visit our outlets
                </ButtonLink>
              </div>
            </Reveal>
          </div>

          <div className="mt-14 grid auto-rows-[12rem] grid-cols-2 gap-4 sm:auto-rows-[16rem] lg:grid-cols-4 lg:auto-rows-[20rem]">
            {SPACE.map(({ image, className }, i) => (
              <Reveal
                key={image.alt}
                delay={i * 0.08}
                className={`group relative overflow-hidden rounded-[2rem] ${className}`}
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  placeholder="blur"
                  className="object-cover transition-transform duration-[1.4s] ease-premium group-hover:scale-105"
                />
                <span className="absolute bottom-4 left-4 rounded-full bg-charcoal/75 px-4 py-1.5 text-xs font-semibold text-cream backdrop-blur-sm">
                  {image.caption}
                </span>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Call to action */}
      <section className="bg-gold py-20 sm:py-24" aria-labelledby="cta-title">
        <div className="container-x flex flex-col items-start justify-between gap-10 lg:flex-row lg:items-center">
          <Reveal>
            <h2 id="cta-title" className="display max-w-2xl text-4xl leading-tight text-charcoal sm:text-5xl">
              Pull up a chair. <em>Bring your people.</em>
            </h2>
          </Reveal>
          <Reveal className="flex flex-wrap gap-3" delay={0.1}>
            <ButtonLink href="/menu" variant="dark" size="lg">
              See the menu
            </ButtonLink>
            <ButtonLink href="/contact" variant="outline-dark" size="lg">
              Contact us
            </ButtonLink>
          </Reveal>
        </div>
      </section>
    </>
  );
}
