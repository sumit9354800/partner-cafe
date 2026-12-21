import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { Marquee } from "@/components/home/Marquee";
import { OrderStarter } from "@/components/home/OrderStarter";
import { OffersStrip } from "@/components/home/OffersStrip";
import { CategoryCarousel } from "@/components/home/CategoryCarousel";
import { ProductRail } from "@/components/home/ProductRail";
import { HowItWorks } from "@/components/home/HowItWorks";
import { BrandIntro } from "@/components/home/BrandIntro";
import { WhyChooseUs } from "@/components/home/WhyChooseUs";
import { OrderOnline } from "@/components/home/OrderOnline";
import { LocationSection } from "@/components/home/LocationSection";
import { InstagramSection } from "@/components/home/InstagramSection";
import { pageMetadata } from "@/lib/seo";

const TITLE = "Partner's Cafe | Order Momos, Pizza & Shakes Online — Tilak Nagar & Janakpuri";

export const metadata: Metadata = {
  ...pageMetadata({
    title: TITLE,
    description:
      "Order online from Partner's Cafe in Tilak Nagar and Janakpuri, New Delhi. Momos, tandoori momos, rolls, pizza, shakes and mojitos — home delivery or pickup, cash on delivery.",
    path: "/",
  }),
  title: { absolute: TITLE },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <OrderStarter />
      <OffersStrip />
      <CategoryCarousel />
      <ProductRail
        categoryId="momos"
        title={
          <>
            Momos, <em className="text-cream">your way</em>
          </>
        }
      />
      <ProductRail
        categoryId="beverages"
        nameMatch="coffee|frappe|shake"
        title={
          <>
            Coffees <em className="text-cream">&amp; shakes</em>
          </>
        }
      />
      <HowItWorks />
      <Marquee />
      <BrandIntro />
      <WhyChooseUs />
      <OrderOnline />
      <LocationSection />
      <InstagramSection />
    </>
  );
}
