import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CATEGORIES } from "@/lib/catalog";
import { Reveal } from "@/components/shared/Reveal";
import { BrandArcs } from "@/components/shared/Icons";

/** Category tiles that jump straight into the ordering menu. */
export function CategoryCarousel() {
  return (
    <section aria-labelledby="cats-title" className="bg-cream pt-20 sm:pt-24">
      <div className="container-x">
        <div className="flex items-end justify-between gap-6">
          <h2 id="cats-title" className="display text-4xl sm:text-5xl">
            What are you <em className="text-rose">craving?</em>
          </h2>
          <Link href="/menu" className="hidden text-sm font-semibold text-charcoal/60 hover:text-charcoal sm:block">
            Full menu →
          </Link>
        </div>
        <ul className="no-scrollbar -mx-5 mt-8 flex snap-x gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-6">
          {CATEGORIES.map((c, i) => (
            <Reveal as="li" key={c.id} delay={i * 0.05} className="w-40 shrink-0 snap-start sm:w-auto">
              <Link
                href={`/menu#cat-${c.id}`}
                className="group relative flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-[1.75rem] bg-charcoal p-4 text-cream"
              >
                {c.image ? (
                  <>
                    <Image
                      src={c.image.src}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 16vw, (min-width: 640px) 33vw, 160px"
                      placeholder="blur"
                      className="object-cover transition-transform duration-[1.2s] ease-premium group-hover:scale-110"
                      style={{ objectPosition: c.image.position }}
                    />
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/20 to-transparent"
                    />
                  </>
                ) : (
                  <BrandArcs className="absolute -top-8 -right-10 size-48 text-gold/30" />
                )}
                <span className="absolute top-3 right-3 flex size-9 items-center justify-center rounded-full bg-cream/15 backdrop-blur-sm transition-colors group-hover:bg-gold group-hover:text-charcoal">
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </span>
                <span className="relative font-display text-xl leading-tight">{c.shortTitle}</span>
                <span className="relative text-xs text-cream/65">{c.productIds.length} items</span>
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
