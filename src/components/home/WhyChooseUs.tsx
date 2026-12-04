import { Armchair, HeartHandshake, Sparkles, UtensilsCrossed } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { SiteImage } from "@/types";
import Image from "next/image";
import { IMAGES } from "@/data/images";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Reveal } from "@/components/shared/Reveal";
import { BrandArcs } from "@/components/shared/Icons";

const FEATURES: Array<{ title: string; text: string; icon: LucideIcon; image: SiteImage }> = [
  {
    title: "A Welcoming Atmosphere",
    text: "A warm, easy-going space on Mall Road where you can settle in, catch up and stay a while.",
    icon: Armchair,
    image: IMAGES.interiorEvening,
  },
  {
    title: "Food for Every Mood",
    text: "Steamed, fried, kurkure or tandoori momos, rolls, pizza, shakes and mojitos — veg and non-veg alike.",
    icon: UtensilsCrossed,
    image: IMAGES.food2,
  },
  {
    title: "Perfect Place to Connect",
    text: "Built around the idea of brotherhood. Bring your friends, your family, your people.",
    icon: HeartHandshake,
    image: IMAGES.interiorGuests,
  },
  {
    title: "Memorable Dining Experience",
    text: "Plates made to share and the small details that turn a casual meal into a good memory.",
    icon: Sparkles,
    image: IMAGES.friesAndCoffee,
  },
];

export function WhyChooseUs() {
  return (
    <section className="relative overflow-hidden bg-cream-200 py-24 sm:py-32" aria-labelledby="why-title">
      <BrandArcs className="pointer-events-none absolute -top-20 -right-40 size-[38rem] text-gold/15" />
      <div className="container-x relative grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <SectionHeading
              eyebrow="Why Partner's Cafe"
              title={
                <span id="why-title">
                  Come hungry, <br />
                  <em className="text-rose">leave as family</em>
                </span>
              }
              description="Everything we do is shaped by one simple belief: food tastes better when it's shared."
            />
            <Reveal delay={0.15} className="relative mt-10 hidden aspect-[4/3] overflow-hidden rounded-[2rem] lg:block">
              <Image
                src={IMAGES.storefrontDay.src}
                alt={IMAGES.storefrontDay.alt}
                fill
                sizes="(min-width: 1024px) 38vw, 0px"
                placeholder="blur"
                className="object-cover"
              />
            </Reveal>
          </div>
        </div>

        <ol className="lg:col-span-7">
          {FEATURES.map(({ title, text, icon: Icon, image }, i) => (
            <Reveal
              as="li"
              key={title}
              delay={i * 0.08}
              className="group grid grid-cols-[auto_1fr] gap-6 border-t border-charcoal/15 py-9 last:border-b sm:gap-10"
            >
              <span className="font-display text-sm text-gold-700">0{i + 1}</span>
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h3 className="display text-3xl transition-colors duration-500 group-hover:text-rose sm:text-4xl">
                    {title}
                  </h3>
                  <p className="mt-3 max-w-md leading-relaxed text-charcoal/65">{text}</p>
                </div>
                <span className="relative size-24 shrink-0 overflow-hidden rounded-[1.25rem] ring-1 ring-charcoal/10 transition-all duration-700 ease-premium group-hover:rotate-[-4deg] group-hover:shadow-[0_20px_40px_-20px_rgba(33,30,29,0.6)] sm:size-28">
                  <Image
                    src={image.src}
                    alt=""
                    fill
                    sizes="112px"
                    placeholder="blur"
                    className="object-cover transition-transform duration-700 ease-premium group-hover:scale-110"
                    style={{ objectPosition: image.position }}
                  />
                  <span className="absolute right-1.5 bottom-1.5 flex size-8 items-center justify-center rounded-full bg-cream/95 text-charcoal transition-colors duration-500 group-hover:bg-gold">
                    <Icon className="size-4" strokeWidth={1.6} aria-hidden="true" />
                  </span>
                </span>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
