import type { Metadata } from "next";
import { GALLERY, IMAGES } from "@/data/images";
import { LINKS } from "@/lib/constants";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/shared/PageHero";
import { GalleryGrid } from "@/components/gallery/GalleryGrid";
import { ButtonLink } from "@/components/shared/Button";
import { InstagramIcon } from "@/components/shared/Icons";

export const metadata: Metadata = pageMetadata({
  title: "Gallery — Food & Cafe Photos",
  description:
    "Photos of food and the cafe at Partner's Cafe, Mall Road, Tilak Nagar, New Delhi. Momos, pizza and our storefront in Old Market.",
  path: "/gallery",
});

export default function GalleryPage() {
  return (
    <>
      <PageHero
        eyebrow="Gallery"
        crumb={{ name: "Gallery", path: "/gallery" }}
        image={IMAGES.interiorGuests}
        title={
          <>
            A look <em className="text-cream">inside</em>
          </>
        }
        description="Plates from our kitchen and a glimpse of the cafe on Mall Road. Tap any photo to view it larger."
      />
      <section className="bg-night py-20 sm:py-28" aria-label="Photo gallery">
        <div className="container-x">
          <GalleryGrid images={GALLERY} />
          <div className="mt-16 flex flex-col items-center gap-5 text-center">
            <p className="font-display text-2xl">More moments on Instagram</p>
            <ButtonLink href={LINKS.instagram} variant="dark" icon={<InstagramIcon className="size-4" />}>
              {LINKS.instagramHandle}
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
