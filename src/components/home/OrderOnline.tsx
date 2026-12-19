import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { BRAND_LOGOS } from "@/data/images";
import { LINKS } from "@/lib/constants";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Reveal } from "@/components/shared/Reveal";

const PLATFORMS = [
  {
    name: "Zomato",
    action: "Order via Zomato",
    text: "Browse the menu and order for delivery.",
    href: LINKS.zomato,
    tile: "bg-[#E23744]",
    logo: (
      <Image src={BRAND_LOGOS.zomato.src} alt={BRAND_LOGOS.zomato.alt} sizes="200px" className="h-auto w-40 sm:w-44" />
    ),
  },
  {
    name: "Swiggy",
    action: "Order via Swiggy",
    text: "Get your favourites delivered to your door.",
    href: LINKS.swiggy,
    tile: "bg-white",
    logo: (
      <Image
        src={BRAND_LOGOS.swiggy.src}
        alt={BRAND_LOGOS.swiggy.alt}
        width={BRAND_LOGOS.swiggy.width}
        height={BRAND_LOGOS.swiggy.height}
        className="h-auto w-40 sm:w-44"
      />
    ),
  },
  {
    name: "District",
    action: "Explore on District",
    text: "See our dining page and plan your visit.",
    href: LINKS.district,
    tile: "bg-[#5E31CA]",
    logo: (
      <Image
        src={BRAND_LOGOS.district.src}
        alt={BRAND_LOGOS.district.alt}
        sizes="160px"
        className="h-auto w-40 sm:w-48"
      />
    ),
  },
];

export function OrderOnline() {
  return (
    <section
      id="order-online"
      className="grain relative bg-charcoal py-24 text-cream sm:py-32"
      aria-labelledby="order-title"
    >
      <div className="container-x">
        <SectionHeading
          align="center"
          tone="light"
          eyebrow="Prefer an app?"
          title={
            <span id="order-title">
              Your Favourite Food Is <br className="hidden sm:block" />
              <em className="text-gold">Just a Click Away</em>
            </span>
          }
          description="Craving momos at home? Order from your favourite app and we'll get cooking."
        />

        <ul className="mt-16 grid gap-5 md:grid-cols-3">
          {PLATFORMS.map((p, i) => (
            <Reveal as="li" key={p.name} delay={i * 0.1}>
              <a
                href={p.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col overflow-hidden rounded-[2rem] border border-cream/12 bg-charcoal-800 transition-all duration-700 ease-premium hover:-translate-y-1.5 hover:border-gold/60 hover:shadow-[0_30px_60px_-30px_rgba(217,164,65,0.45)]"
              >
                <span className={`relative flex h-44 items-center justify-center overflow-hidden ${p.tile}`}>
                  <span className="transition-transform duration-700 ease-premium group-hover:scale-105">{p.logo}</span>
                </span>
                <span className="flex flex-1 items-end justify-between gap-4 p-7">
                  <span>
                    <span className="display block text-3xl">{p.action}</span>
                    <span className="mt-2 block text-sm leading-relaxed text-cream/55">{p.text}</span>
                  </span>
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-full border border-cream/20 transition-all duration-500 group-hover:rotate-45 group-hover:border-gold group-hover:bg-gold group-hover:text-charcoal">
                    <ArrowUpRight className="size-5" aria-hidden="true" />
                  </span>
                </span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
