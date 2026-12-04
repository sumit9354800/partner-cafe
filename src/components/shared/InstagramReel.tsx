import { InstagramIcon } from "@/components/shared/Icons";

/**
 * Lightweight Instagram reel embed: a lazy-loaded iframe instead of Instagram's
 * embed.js, so no third-party script runs on page load. A link sits underneath
 * as a fallback if the embed is blocked.
 */
export function InstagramReel({ url, index }: { url: string; index: number }) {
  const embedUrl = `${url.replace(/\/?$/, "/")}embed/`;
  return (
    <div className="relative mx-auto h-[34rem] w-full max-w-[22rem] overflow-hidden rounded-[1.75rem] bg-white ring-1 ring-cream/15 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)]">
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-charcoal-800 text-cream"
      >
        <InstagramIcon className="size-10 text-gold" />
        <span className="text-sm font-semibold">Watch reel {index} on Instagram</span>
      </a>
      <iframe
        src={embedUrl}
        title={`Partner's Cafe Instagram reel ${index}`}
        loading="lazy"
        allow="encrypted-media; picture-in-picture"
        allowFullScreen
        className="relative size-full border-0"
      />
    </div>
  );
}
