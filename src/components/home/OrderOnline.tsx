import { ArrowUpRight } from "lucide-react";
import { ORDER_PLATFORMS } from "@/data/social-links";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Reveal } from "@/components/shared/Reveal";

const ACTIONS: Record<string, string> = {
  Zomato: "Order via",
  Swiggy: "Order via",
  District: "Explore on",
};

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
          eyebrow="Order online"
          title={
            <span id="order-title">
              Your Favourite Food Is <br className="hidden sm:block" />
              <em className="text-gold">Just a Click Away</em>
            </span>
          }
          description="Craving momos at home? Order from your favourite app and we'll get cooking."
        />

        <ul className="mt-16 grid gap-5 md:grid-cols-3">
          {ORDER_PLATFORMS.map((platform, i) => (
            <Reveal as="li" key={platform.label} delay={i * 0.1}>
              <a
                href={platform.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative flex h-full min-h-60 md:min-h-72 flex-col justify-between overflow-hidden rounded-[2rem] border border-cream/12 bg-charcoal-800 p-8 transition-all duration-700 ease-premium hover:-translate-y-1.5 hover:border-gold/60"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 translate-y-full bg-gold transition-transform duration-700 ease-premium group-hover:translate-y-0"
                />
                <span className="relative flex items-start justify-between">
                  <span className="font-display text-sm text-gold transition-colors duration-500 group-hover:text-charcoal">
                    0{i + 1}
                  </span>
                  <span className="flex size-12 items-center justify-center rounded-full border border-cream/20 transition-all duration-500 group-hover:rotate-45 group-hover:border-charcoal group-hover:bg-charcoal group-hover:text-gold">
                    <ArrowUpRight className="size-5" aria-hidden="true" />
                  </span>
                </span>
                <span className="relative">
                  <span className="block text-sm tracking-wide text-cream/60 transition-colors duration-500 group-hover:text-charcoal/70">
                    {ACTIONS[platform.label] ?? "Visit"}
                  </span>
                  <span className="display mt-1 block text-5xl transition-colors duration-500 group-hover:text-charcoal">
                    {platform.label}
                  </span>
                  <span className="mt-4 block text-sm leading-relaxed text-cream/55 transition-colors duration-500 group-hover:text-charcoal/75">
                    {platform.description}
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
