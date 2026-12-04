import { LINKS } from "@/lib/constants";
import { cn } from "@/lib/utils";

/** Lazy-loaded Google Maps embed (no API key required). */
export function MapEmbed({ className }: { className?: string }) {
  return (
    <div className={cn("relative bg-charcoal-700", className)}>
      <iframe
        title="Map showing Partner's Cafe, Mall Road, Tilak Nagar, New Delhi"
        src={LINKS.mapEmbed}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="absolute inset-0 size-full border-0 grayscale-[35%] contrast-[1.05]"
        allowFullScreen
      />
      <a
        href={LINKS.directions}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute right-4 bottom-4 z-10 rounded-full bg-charcoal/90 px-4 py-2 text-xs font-semibold text-cream shadow-lg backdrop-blur-sm transition-colors hover:bg-gold hover:text-charcoal"
      >
        Open in Google Maps
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </div>
  );
}
