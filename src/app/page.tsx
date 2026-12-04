import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { Marquee } from "@/components/home/Marquee";
import { BrandIntro } from "@/components/home/BrandIntro";
import { FoodShowcase } from "@/components/home/FoodShowcase";
import { WhyChooseUs } from "@/components/home/WhyChooseUs";
import { OrderOnline } from "@/components/home/OrderOnline";
import { GalleryPreview } from "@/components/home/GalleryPreview";
import { LocationSection } from "@/components/home/LocationSection";
import { InstagramSection } from "@/components/home/InstagramSection";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Partner's Cafe Tilak Nagar | Taste of Brotherhood — Cafe in West Delhi",
    description:
      "Partner's Cafe in Tilak Nagar and Janakpuri, New Delhi. Momos, tandoori momos, rolls, pizza, shakes and mojitos. Dine in or order on Zomato and Swiggy.",
    path: "/",
  }),
  title: { absolute: "Partner's Cafe Tilak Nagar | Taste of Brotherhood — Cafe in West Delhi" },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <Marquee />
      <BrandIntro />
      <FoodShowcase />
      <WhyChooseUs />
      <OrderOnline />
      <GalleryPreview />
      <LocationSection />
      <InstagramSection />
    </>
  );
}
