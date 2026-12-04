/** Offerings printed on the cafe's own signage and menu card. */
const ITEMS = ["Momos", "Tandoori Momos", "Rolls", "Fries", "Pizza", "Coffee", "Shakes", "Virgin Mojitos"];

export function Marquee() {
  const row = [...ITEMS, ...ITEMS];
  return (
    <div className="overflow-hidden border-y border-gold/25 bg-charcoal py-5 text-cream" aria-label="What we serve">
      <ul className="flex w-max animate-marquee items-center gap-10 pr-10 hover:[animation-play-state:paused]">
        {row.map((item, i) => (
          <li
            key={`${item}-${i}`}
            aria-hidden={i >= ITEMS.length ? true : undefined}
            className="flex items-center gap-10 font-display text-2xl font-light whitespace-nowrap italic sm:text-3xl"
          >
            {item}
            <span className="text-base text-gold not-italic">✦</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
