import type { Metadata } from "next";
import { ArrowUpRight, Info } from "lucide-react";
import { MENU, MENU_CATEGORIES, MENU_LAST_UPDATED_NOTE } from "@/data/menu";
import { pageMetadata } from "@/lib/seo";
import { LINKS } from "@/lib/constants";
import { PageHero } from "@/components/shared/PageHero";
import { DietMark } from "@/components/shared/DietMark";
import { ButtonLink } from "@/components/shared/Button";
import { MenuCategoryNav } from "@/components/menu/MenuCategoryNav";
import { MenuSections } from "@/components/menu/MenuSections";

export const metadata: Metadata = pageMetadata({
  title: "Menu — Momos, Tandoori Momos, Pizza, Rolls & Shakes",
  description:
    "See the Partner's Cafe menu with prices: steamed, fried, Afghani, kurkure and tandoori momos, spring rolls, pizza, platters, cold coffee, shakes and virgin mojitos in Tilak Nagar, Delhi.",
  path: "/menu",
});

const MENU_ROOT_ID = "menu-root";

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

      <MenuCategoryNav categories={MENU_CATEGORIES} rootId={MENU_ROOT_ID} />

      <div id={MENU_ROOT_ID} data-filter="all" className="bg-cream py-20 sm:py-28">
        <div className="container-x">
          <MenuSections sections={MENU} />

          <aside className="mt-24 flex flex-col gap-8 rounded-[2rem] bg-charcoal p-8 text-cream sm:p-12 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex gap-4">
              <Info className="mt-1 size-5 shrink-0 text-gold" aria-hidden="true" />
              <div>
                <p className="font-display text-2xl">Good to know</p>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-cream/65">{MENU_LAST_UPDATED_NOTE}</p>
                <a
                  href="/images/menu-card.webp"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-gold hover:underline"
                >
                  View our printed menu card <ArrowUpRight className="size-4" aria-hidden="true" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href={LINKS.zomato}>Order on Zomato</ButtonLink>
              <ButtonLink href={LINKS.swiggy} variant="outline-light">
                Order on Swiggy
              </ButtonLink>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
