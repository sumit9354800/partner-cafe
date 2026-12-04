import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { MENU, MENU_CATEGORIES, MENU_LAST_UPDATED_NOTE } from "@/data/menu";
import { BRAND_LOGOS, IMAGES } from "@/data/images";
import { pageMetadata } from "@/lib/seo";
import { LINKS } from "@/lib/constants";
import { PageHero } from "@/components/shared/PageHero";
import { DietMark } from "@/components/shared/DietMark";
import { MenuCategoryNav } from "@/components/menu/MenuCategoryNav";
import { MenuSections } from "@/components/menu/MenuSections";
import { CravingCards } from "@/components/menu/CravingCards";

export const metadata: Metadata = pageMetadata({
  title: "Menu — Momos, Tandoori Momos, Pizza, Rolls & Shakes",
  description:
    "See the Partner's Cafe menu with prices: steamed, fried, Afghani, kurkure and tandoori momos, spring rolls, pizza, platters, cold coffee, shakes and virgin mojitos in Tilak Nagar, Delhi.",
  path: "/menu",
});

const MENU_ROOT_ID = "menu-root";

const ORDER = [
  {
    href: LINKS.zomato,
    label: "Order on Zomato",
    tile: "bg-[#E23744]",
    logo: <Image src={BRAND_LOGOS.zomato.src} alt="Zomato" sizes="120px" className="h-auto w-24" />,
  },
  {
    href: LINKS.swiggy,
    label: "Order on Swiggy",
    tile: "bg-white",
    logo: (
      <Image
        src={BRAND_LOGOS.swiggy.src}
        alt="Swiggy"
        width={BRAND_LOGOS.swiggy.width}
        height={BRAND_LOGOS.swiggy.height}
        className="h-auto w-24"
      />
    ),
  },
  {
    href: LINKS.district,
    label: "Explore on District",
    tile: "bg-[#5E31CA]",
    logo: <Image src={BRAND_LOGOS.district.src} alt="District" sizes="100px" className="h-auto w-20" />,
  },
];

export default function MenuPage() {
  return (
    <>
      <PageHero
        eyebrow="Our Menu"
        crumb={{ name: "Menu", path: "/menu" }}
        title={
          <>
            Food, drinks <em className="text-gold">&amp; vibes</em>
          </>
        }
        description="Momos six ways, tandoori momos, spring rolls, pizza, platters and a full bar of coffees, shakes and virgin mojitos."
        image={IMAGES.food2}
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-cream/70">
          <span className="inline-flex items-center gap-2 rounded-full bg-cream px-3 py-1.5 text-charcoal">
            <DietMark diet="veg" /> Veg
          </span>
          <span className="inline-flex items-center gap-2 rounded-full bg-cream px-3 py-1.5 text-charcoal">
            <DietMark diet="non-veg" /> Non-veg
          </span>
          <span>Prices in ₹ · Half / Full where shown</span>
        </div>
      </PageHero>

      <CravingCards sections={MENU} />

      <div className="mt-12">
        <MenuCategoryNav categories={MENU_CATEGORIES} rootId={MENU_ROOT_ID} />

        <div id={MENU_ROOT_ID} data-filter="all" className="bg-cream py-16 sm:py-24">
          <div className="container-x">
            <MenuSections sections={MENU} />

            <aside className="mt-24 grid overflow-hidden rounded-[2.5rem] bg-charcoal text-cream lg:grid-cols-12">
              <a
                href="/images/menu-card.webp"
                target="_blank"
                rel="noopener noreferrer"
                className="group relative min-h-72 overflow-hidden lg:col-span-4"
              >
                <Image
                  src={IMAGES.menuCard.src}
                  alt={IMAGES.menuCard.alt}
                  fill
                  sizes="(min-width: 1024px) 33vw, 100vw"
                  placeholder="blur"
                  className="object-cover transition-transform duration-[1.2s] ease-premium group-hover:scale-105"
                />
                <span className="absolute inset-x-4 bottom-4 inline-flex items-center justify-center gap-1.5 rounded-full bg-charcoal/85 px-4 py-2.5 text-sm font-semibold text-gold backdrop-blur-sm">
                  View our printed menu card <ArrowUpRight className="size-4" aria-hidden="true" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </span>
              </a>
              <div className="flex flex-col justify-center p-8 sm:p-12 lg:col-span-8">
                <p className="eyebrow text-gold">Hungry already?</p>
                <p className="display mt-4 text-4xl sm:text-5xl">
                  Order online or <em className="text-gold">drop by</em>
                </p>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-cream/60">{MENU_LAST_UPDATED_NOTE}</p>
                <ul className="mt-8 grid gap-3 sm:grid-cols-3">
                  {ORDER.map((o) => (
                    <li key={o.href}>
                      <a
                        href={o.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center justify-between gap-3 overflow-hidden rounded-2xl border border-cream/15 transition-colors hover:border-gold"
                      >
                        <span className={`flex h-16 w-28 shrink-0 items-center justify-center ${o.tile}`}>
                          {o.logo}
                        </span>
                        <span className="pr-4 text-right text-xs font-semibold text-cream/80 group-hover:text-gold">
                          {o.label.split(" on ")[0]}
                          <ArrowUpRight className="ml-1 inline size-3.5" aria-hidden="true" />
                        </span>
                        <span className="sr-only">{o.label} (opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </>
  );
}
