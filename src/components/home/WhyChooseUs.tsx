import { Armchair, HeartHandshake, Sparkles, UtensilsCrossed } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Reveal } from "@/components/shared/Reveal";
import { BrandArcs } from "@/components/shared/Icons";

const FEATURES: Array<{ title: string; text: string; icon: LucideIcon }> = [
  {
    title: "A Welcoming Atmosphere",
    text: "A warm, easy-going space on Mall Road where you can settle in, catch up and stay a while.",
    icon: Armchair,
  },
  {
    title: "Food for Every Mood",
    text: "Steamed, fried, kurkure or tandoori momos, rolls, pizza, shakes and mojitos — veg and non-veg alike.",
    icon: UtensilsCrossed,
  },
  {
    title: "Perfect Place to Connect",
    text: "Built around the idea of brotherhood. Bring your friends, your family, your people.",
    icon: HeartHandshake,
  },
  {
    title: "Memorable Dining Experience",
    text: "Plates made to share and the small details that turn a casual meal into a good memory.",
    icon: Sparkles,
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
          </div>
        </div>

        <ol className="lg:col-span-7">
          {FEATURES.map(({ title, text, icon: Icon }, i) => (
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
                <span className="flex size-14 shrink-0 items-center justify-center rounded-full border border-charcoal/15 text-charcoal transition-all duration-500 ease-premium group-hover:rotate-[-8deg] group-hover:border-gold group-hover:bg-gold">
                  <Icon className="size-6" strokeWidth={1.5} aria-hidden="true" />
                </span>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
