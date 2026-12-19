import Image from "next/image";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { IMAGES } from "@/data/images";
import { SITE } from "@/lib/constants";
import { ButtonLink } from "@/components/shared/Button";
import { BrandArcs } from "@/components/shared/Icons";
import { HeroSlideshow } from "@/components/home/HeroSlideshow";

const delay = (s: number) => ({ ["--delay" as string]: `${s}s` });

function RotatingBadge() {
  const text = `${SITE.statement.toUpperCase()} • ${SITE.tagline.toUpperCase()} • `;
  return (
    <div className="relative flex size-32 items-center justify-center rounded-full bg-charcoal ring-1 ring-gold/30 sm:size-36">
      <svg viewBox="0 0 120 120" className="absolute inset-0 animate-spin-slow text-gold" aria-hidden="true">
        <defs>
          <path id="badge-circle" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" />
        </defs>
        <text fontSize="7" letterSpacing="1" fill="currentColor" fontWeight={600}>
          <textPath href="#badge-circle" textLength="286" lengthAdjust="spacing">
            {text}
          </textPath>
        </text>
      </svg>
      <Image src={IMAGES.logo.src} alt="" sizes="64px" className="size-14 rounded-full sm:size-16" />
    </div>
  );
}

export function Hero() {
  return (
    <section className="grain relative overflow-hidden bg-charcoal text-cream" aria-labelledby="hero-title">
      {/* Decorative brand arcs */}
      <BrandArcs className="pointer-events-none absolute top-24 -left-48 size-[40rem] animate-float text-gold/[0.08]" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 right-[8%] size-72 rounded-full bg-gold/10 blur-[120px]"
      />

      <div className="container-x relative grid min-h-[100svh] items-center gap-14 pt-32 pb-32 lg:grid-cols-12 lg:gap-8 lg:pt-28">
        <div className="lg:col-span-6 xl:col-span-6">
          <p className="eyebrow rise text-gold" style={delay(0.15)}>
            Tilak Nagar · Janakpuri · New Delhi
          </p>
          <h1
            id="hero-title"
            className="display rise mt-7 text-[3.6rem] leading-[0.95] sm:text-7xl lg:text-[5.6rem] xl:text-[6.4rem]"
            style={delay(0.25)}
          >
            Taste of <br />
            <em className="font-normal text-gold italic">Brotherhood</em>
          </h1>
          <p className="rise mt-8 font-display text-xl text-cream/90 italic sm:text-2xl" style={delay(0.4)}>
            Good Food. Great Moments. Stronger Connections.
          </p>
          <p className="rise mt-5 max-w-lg leading-relaxed text-cream/65 sm:text-lg" style={delay(0.5)}>
            Discover delicious food, refreshing moments, and the warmth of togetherness at Partner&apos;s Cafe.
          </p>
          <div className="rise mt-10 flex flex-wrap gap-4" style={delay(0.6)}>
            <ButtonLink
              href="/menu"
              size="lg"
              icon={
                <ArrowRight
                  className="size-4 order-last transition-transform duration-500 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              }
            >
              Order Now
            </ButtonLink>
            <ButtonLink
              href="/orders"
              variant="outline-light"
              size="lg"
              icon={<ShoppingBag className="size-4" aria-hidden="true" />}
            >
              Track Order
            </ButtonLink>
          </div>
          <div
            className="rise mt-14 flex items-center gap-4 text-xs font-semibold tracking-[0.25em] text-cream/50 uppercase"
            style={delay(0.75)}
          >
            <span className="h-px w-10 bg-gold/60" />
            {SITE.statement}
          </div>
        </div>

        {/* Editorial image composition */}
        <div className="relative lg:col-span-6 xl:col-span-6">
          <div className="rise relative mx-auto max-w-xl lg:mr-0 lg:ml-auto" style={delay(0.35)}>
            <HeroSlideshow
              slides={[IMAGES.food1, IMAGES.sandwiches, IMAGES.food2, IMAGES.cheesePull, IMAGES.friesAndCoffee]}
              className="aspect-[4/5] rounded-[2.5rem] rounded-tl-[9rem] ring-1 ring-cream/10 sm:rounded-tl-[12rem] lg:aspect-auto lg:h-[min(70svh,40rem)]"
            />

            <div className="rise absolute -bottom-10 -left-2 w-[42%] sm:-left-12 sm:w-[46%]" style={delay(0.7)}>
              <div className="relative aspect-square overflow-hidden rounded-[2rem] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.7)] ring-8 ring-charcoal">
                <Image
                  src={IMAGES.coldCoffee.src}
                  alt={IMAGES.coldCoffee.alt}
                  fill
                  sizes="(min-width: 1024px) 260px, 45vw"
                  placeholder="blur"
                  className="object-cover"
                />
              </div>
            </div>

            <div className="rise absolute -top-10 left-2 sm:-top-8 sm:-right-8 sm:left-auto" style={delay(0.9)}>
              <RotatingBadge />
            </div>

            <span
              aria-hidden="true"
              className="absolute top-1/2 -right-5 hidden h-40 w-px bg-gradient-to-b from-transparent via-gold/70 to-transparent lg:block"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
