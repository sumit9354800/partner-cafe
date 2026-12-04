import type { Metadata } from "next";
import { ButtonLink } from "@/components/shared/Button";
import { BrandArcs } from "@/components/shared/Icons";

export const metadata: Metadata = {
  title: "Page Not Found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <section className="grain relative flex min-h-[100svh] items-center overflow-hidden bg-charcoal text-cream">
      <BrandArcs className="pointer-events-none absolute top-1/2 left-1/2 size-[44rem] -translate-x-1/2 -translate-y-1/2 text-gold/10" />
      <div className="container-x relative py-40 text-center">
        <p className="eyebrow justify-center text-gold">Error 404</p>
        <h1 className="display mt-6 text-[7rem] leading-none sm:text-[11rem]">
          4<em className="text-gold">0</em>4
        </h1>
        <p className="mx-auto mt-6 max-w-md text-lg text-cream/65">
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
