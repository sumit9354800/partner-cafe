import { INSTAGRAM_REELS } from "@/data/images";
import { LINKS } from "@/lib/constants";
import { ButtonLink } from "@/components/shared/Button";
import { InstagramIcon } from "@/components/shared/Icons";
import { Reveal } from "@/components/shared/Reveal";
import { InstagramReel } from "@/components/shared/InstagramReel";

export function InstagramSection() {
  return (
    <section
      className="grain relative overflow-hidden bg-charcoal py-24 text-cream sm:py-32"
      aria-labelledby="insta-title"
    >
      <div className="container-x grid items-center gap-16 lg:grid-cols-12">
        <Reveal className="lg:col-span-5">
          <p className="eyebrow text-gold">{LINKS.instagramHandle}</p>
          <h2 id="insta-title" className="display mt-5 text-[2.6rem] leading-[1.04] sm:text-6xl">
            Follow the <em className="text-gold">Taste of Brotherhood</em>
          </h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-cream/65">
            Fresh plates, new drinks and everyday moments from the cafe — watch our latest reels and follow along.
          </p>
          <div className="mt-10">
            <ButtonLink href={LINKS.instagram} size="lg" icon={<InstagramIcon className="size-5" />}>
              Follow on Instagram
            </ButtonLink>
          </div>
        </Reveal>

        <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
          {INSTAGRAM_REELS.map((url, i) => (
            <Reveal key={url} delay={i * 0.12} className={i === 1 ? "sm:mt-16" : undefined}>
              <InstagramReel url={url} index={i + 1} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
