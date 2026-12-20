import type { Metadata } from "next";
import Image from "next/image";
import { IMAGES, MASCOT } from "@/data/images";
import { ButtonLink } from "@/components/shared/Button";
import { BrandArcs } from "@/components/shared/Icons";

export const metadata: Metadata = {
  title: "Page Not Found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <section className="grain relative isolate flex min-h-[100svh] items-center overflow-hidden bg-surface text-white">
      <div className="hero-kenburns absolute inset-0 -z-20">
        <Image src={IMAGES.food2.src} alt="" fill priority sizes="100vw" placeholder="blur" className="object-cover" />
      </div>
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-night/85" />
      <BrandArcs className="pointer-events-none absolute top-1/2 left-1/2 size-[44rem] -translate-x-1/2 -translate-y-1/2 text-white/10" />
      <div className="container-x relative py-40 text-center">
        <p className="eyebrow justify-center text-coral">Error 404</p>
        <h1 className="impact mt-6 flex items-center justify-center gap-2 text-[8rem] leading-none sm:text-[13rem]">
          4
          <Image src={MASCOT} alt="0" sizes="200px" className="h-28 w-auto -rotate-12 sm:h-44" />4
        </h1>
        <p className="mx-auto mt-6 max-w-md text-lg text-muted">
          Looks like this plate is empty. The page you&apos;re looking for isn&apos;t on our menu.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/" size="lg">
            Back to home
          </ButtonLink>
          <ButtonLink href="/menu" variant="outline-light" size="lg">
            See the menu
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
