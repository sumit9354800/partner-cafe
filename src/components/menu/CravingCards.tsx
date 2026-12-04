import Image from "next/image";
import { ArrowDownRight } from "lucide-react";
import type { MenuSection } from "@/types";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/shared/Reveal";
import { BrandArcs } from "@/components/shared/Icons";

/** Visual jump-links into each menu section. */
export function CravingCards({ sections }: { sections: MenuSection[] }) {
  return (
    <section className="bg-cream pt-16 sm:pt-20" aria-labelledby="craving-title">
      <div className="container-x">
        <div className="flex items-end justify-between gap-6">
          <h2 id="craving-title" className="display text-3xl sm:text-4xl">
            What are you <em className="text-rose">craving?</em>
          </h2>
          <p className="hidden text-sm text-charcoal/55 sm:block">Tap a category to jump to it</p>
        </div>
        <ul className="-mx-5 mt-8 flex snap-x gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-6">
          {sections.map((s, i) => (
            <Reveal as="li" key={s.id} delay={i * 0.05} className="w-40 shrink-0 snap-start sm:w-auto">
              <a
                href={`#${s.id}`}
                className={cn(
                  "group relative flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-[1.75rem] p-4 text-cream",
                  s.image ? "bg-charcoal" : i % 2 ? "bg-rose" : "bg-charcoal",
                )}
              >
                {s.image ? (
                  <>
                    <Image
                      src={s.image.src}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 16vw, (min-width: 640px) 33vw, 160px"
                      placeholder="blur"
                      style={{ objectPosition: s.image.position }}
                      className="object-cover transition-transform duration-[1.2s] ease-premium group-hover:scale-110"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/20 to-transparent"
                    />
                  </>
                ) : (
                  <BrandArcs className="absolute -top-8 -right-10 size-48 text-cream/20 transition-transform duration-700 group-hover:rotate-12" />
                )}
                <span className="absolute top-3 right-3 flex size-9 items-center justify-center rounded-full bg-cream/15 backdrop-blur-sm transition-colors duration-500 group-hover:bg-gold group-hover:text-charcoal">
                  <ArrowDownRight className="size-4" aria-hidden="true" />
                </span>
                <span className="relative font-display text-xl leading-tight">{s.title.split(",")[0]}</span>
              </a>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
