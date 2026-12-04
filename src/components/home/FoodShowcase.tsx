import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { IMAGES } from "@/data/images";
import { MENU } from "@/data/menu";
import type { SiteImage } from "@/types";
import { cn } from "@/lib/utils";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Reveal } from "@/components/shared/Reveal";

function countItems() {
  let momoStyles = 0;
  let rolls = 0;
  let drinks = 0;
  for (const section of MENU) {
    if (section.kind === "matrix" && section.id === "momos") momoStyles = section.styles.length;
    if (section.kind === "list" && section.id === "spring-rolls")
      rolls = section.groups.flatMap((g) => g.items).filter((i) => !i.hidden).length;
    if (section.kind === "list" && section.id === "beverages")
      drinks = section.groups.flatMap((g) => g.items).filter((i) => !i.hidden && i.price !== "MRP").length;
  }
  return { momoStyles, rolls, drinks };
}

function ShowcaseCard({
  image,
  label,
  className,
  sizes,
  large,
}: {
  image: SiteImage;
  label: string;
  className?: string;
  sizes: string;
  large?: boolean;
}) {
  return (
    <figure className={cn("group relative overflow-hidden rounded-[2rem] bg-charcoal-800", className)}>
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes={sizes}
        placeholder="blur"
        className="object-cover transition-transform duration-[1.4s] ease-premium group-hover:scale-[1.06]"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/10 to-transparent"
        aria-hidden="true"
      />
      <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 sm:p-8">
        <span className={cn("display text-cream", large ? "text-3xl sm:text-5xl" : "text-2xl sm:text-3xl")}>
          {label}
        </span>
        <span
          className="flex size-11 shrink-0 translate-y-2 items-center justify-center rounded-full bg-gold text-charcoal opacity-0 transition-all duration-500 ease-premium group-hover:translate-y-0 group-hover:opacity-100"
          aria-hidden="true"
        >
          <ArrowUpRight className="size-5" />
        </span>
      </figcaption>
    </figure>
  );
}

export function FoodShowcase() {
  const { momoStyles, rolls, drinks } = countItems();
  return (
    <section className="grain relative bg-charcoal py-24 text-cream sm:py-32" aria-labelledby="showcase-title">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="From our kitchen"
            title={
              <span id="showcase-title">
                Made for <em className="text-gold">Food Lovers</em>
              </span>
            }
            description="Plates built for sharing, and flavours that keep you coming back."
            tone="light"
          />
          <Reveal>
            <Link
              href="/menu"
              className="group inline-flex items-center gap-2 border-b border-gold/50 pb-1 text-sm font-semibold tracking-wide text-gold transition-colors hover:border-gold"
            >
              View the full menu
              <ArrowUpRight
                className="size-4 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </Link>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-5 lg:grid-cols-12 lg:grid-rows-2">
          <Reveal className="lg:col-span-7 lg:row-span-2">
            <Link href="/menu#momos" aria-label="See our momos on the menu" className="block h-full">
              <ShowcaseCard
                image={IMAGES.food1}
                label="Momos, made your way"
                large
                sizes="(min-width: 1024px) 58vw, 100vw"
                className="aspect-[4/3] h-full lg:aspect-auto lg:min-h-[36rem]"
              />
            </Link>
          </Reveal>
          <Reveal className="lg:col-span-5" delay={0.1}>
            <Link href="/menu#momos" aria-label="See momo styles on the menu" className="block h-full">
              <ShowcaseCard
                image={IMAGES.food2}
                label="Crunch in every bite"
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="aspect-[16/10] h-full lg:aspect-auto"
              />
            </Link>
          </Reveal>
          <Reveal className="grid gap-5 sm:grid-cols-2 lg:col-span-5" delay={0.2}>
            <Link href="/menu#pizza" aria-label="See pizzas on the menu" className="block">
              <ShowcaseCard
                image={IMAGES.food3}
                label="Pizza to share"
                sizes="(min-width: 1024px) 20vw, 50vw"
                className="aspect-square h-full lg:aspect-auto"
              />
            </Link>
            <div className="flex flex-col justify-between rounded-[2rem] border border-gold/25 p-7">
              <p className="text-xs font-semibold tracking-[0.25em] text-gold uppercase">On the menu</p>
              <ul className="mt-6 space-y-3">
                {[
                  [momoStyles, "momo styles"],
                  [rolls, "spring rolls"],
                  [drinks, "coffees, shakes & mojitos"],
                ].map(([n, label]) => (
                  <li key={label} className="flex items-baseline gap-3">
                    <span className="font-display text-4xl text-cream">{n}</span>
                    <span className="text-sm text-cream/60">{label}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
