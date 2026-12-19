import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { MENU_LAST_UPDATED_NOTE } from "@/data/menu";
import { BRAND_LOGOS, IMAGES } from "@/data/images";
import { pageMetadata } from "@/lib/seo";
import { LINKS } from "@/lib/constants";
import { PageHero } from "@/components/shared/PageHero";
import { DietMark } from "@/components/shared/DietMark";
import { ShopMenu } from "@/components/shop/ShopMenu";
import { FulfilmentSwitch } from "@/components/shop/FulfilmentSwitch";

export const metadata: Metadata = pageMetadata({
  title: "Order Online — Menu with Prices",
  description:
    "Order from the Partner's Cafe menu: momos, tandoori momos, spring rolls, pizza, platters, cold coffee, shakes and virgin mojitos. Home delivery or pickup in Tilak Nagar and Janakpuri, Delhi.",
  path: "/menu",
});

const ORDER = [
  {
    href: LINKS.zomato,
    label: "Zomato",
    tile: "bg-[#E23744]",
    logo: <Image src={BRAND_LOGOS.zomato.src} alt="Zomato" sizes="120px" className="h-auto w-24" />,
  },
  {
    href: LINKS.swiggy,
    label: "Swiggy",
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
    label: "District",
    tile: "bg-[#5E31CA]",
    logo: <Image src={BRAND_LOGOS.district.src} alt="District" sizes="120px" className="h-auto w-24" />,
  },
];

export default function MenuPage() {
  return (
    <>
      <PageHero
        compact
        eyebrow="Order online"
        crumb={{ name: "Menu", path: "/menu" }}
        image={IMAGES.food2}
        title={
          <>
            Hungry? <em className="text-gold">Let&apos;s fix that.</em>
          </>
        }
        description="Pick your favourites, choose delivery or pickup, and pay cash when your food arrives."
      >
        <div className="flex flex-wrap items-center gap-3 text-sm text-cream/75">
          <span className="inline-flex items-center gap-2 rounded-full bg-cream px-3 py-1.5 text-charcoal">
            <DietMark diet="veg" /> Veg
          </span>
          <span className="inline-flex items-center gap-2 rounded-full bg-cream px-3 py-1.5 text-charcoal">
            <DietMark diet="non-veg" /> Non-veg
          </span>
          <span>Cash on Delivery · Pay at Outlet</span>
        </div>
      </PageHero>

      {/* Order type on phones/tablets (desktop shows it beside the cart) */}
      <div className="container-x pt-6 lg:hidden">
        <div className="rounded-[1.5rem] border border-charcoal/10 bg-white p-4">
          <FulfilmentSwitch />
        </div>
      </div>

      <ShopMenu />

      <section className="container-x pb-20" aria-label="More ways to order">
        <div className="grid overflow-hidden rounded-[2.5rem] bg-charcoal text-cream lg:grid-cols-12">
          <a
            href="/images/menu-card.webp"
            target="_blank"
            rel="noopener noreferrer"
            className="group relative min-h-64 overflow-hidden lg:col-span-4"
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
            <p className="eyebrow text-gold">Also on</p>
            <p className="display mt-4 text-4xl sm:text-5xl">
              Prefer an app? <em className="text-gold">We&apos;re there too.</em>
            </p>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-cream/60">{MENU_LAST_UPDATED_NOTE}</p>
            <ul className="mt-8 grid grid-cols-3 gap-3">
              {ORDER.map((o) => (
                <li key={o.href}>
                  <a
                    href={o.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex h-16 items-center justify-center rounded-2xl ${o.tile} ring-1 ring-cream/10 transition-transform duration-500 ease-premium hover:-translate-y-1`}
                  >
                    {o.logo}
                    <span className="sr-only">Order on {o.label} (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
