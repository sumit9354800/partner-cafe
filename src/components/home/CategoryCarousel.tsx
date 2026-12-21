"use client";

import Image from "next/image";
import Link from "next/link";
import { useCatalog } from "@/hooks/useShop";
import { MASCOT } from "@/data/images";
import { Reveal } from "@/components/shared/Reveal";

/** Swiggy-style round category shortcuts into the ordering menu. */
export function CategoryCarousel() {
  const { categories: all, products } = useCatalog();
  // Hide categories that have no items yet
  const categories = all.filter((c) => products.some((p) => p.categoryId === c.id));
  return (
    <section aria-labelledby="cats-title" className="bg-night pt-16 sm:pt-20">
      <div className="container-x">
        <div className="flex items-end justify-between gap-6">
          <h2 id="cats-title" className="display text-3xl sm:text-4xl">
            What&apos;s on your mind?
          </h2>
          <Link href="/menu" className="hidden shrink-0 text-sm font-semibold text-muted hover:text-white sm:block">
            Full menu →
          </Link>
        </div>
        <ul className="no-scrollbar -mx-4 px-4 min-[380px]:-mx-5 min-[380px]:px-5 mt-8 flex snap-x gap-5 overflow-x-auto pb-2 sm:mx-0 sm:gap-8 sm:px-0 lg:justify-between">
          {categories.map((c, i) => (
            <Reveal as="li" key={c.id} delay={i * 0.05} className="shrink-0 snap-start">
              <Link
                href={`/menu#cat-${c.id}`}
                className="group flex w-24 flex-col items-center gap-3 text-center sm:w-32"
              >
                <span className="relative size-24 overflow-hidden rounded-full border-2 border-line bg-surface transition-colors duration-300 group-hover:border-coral sm:size-32">
                  <Image
                    src={c.image?.src ?? MASCOT}
                    alt=""
                    fill
                    sizes="128px"
                    className={
                      c.image
                        ? "object-cover transition-transform duration-500 group-hover:scale-110"
                        : "object-contain p-5"
                    }
                    style={{ objectPosition: c.image?.position }}
                  />
                </span>
                <span className="font-display text-sm leading-tight font-semibold sm:text-base">{c.shortTitle}</span>
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
