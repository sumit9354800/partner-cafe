import { Banknote, Bike, UtensilsCrossed } from "lucide-react";
import { Reveal } from "@/components/shared/Reveal";

const STEPS = [
  {
    icon: UtensilsCrossed,
    title: "Pick your favourites",
    text: "Browse the menu and customise your momos just the way you like.",
  },
  {
    icon: Bike,
    title: "Delivery or pickup",
    text: "Get it delivered, or collect it from our Tilak Nagar or Janakpuri outlet.",
  },
  { icon: Banknote, title: "Pay when it arrives", text: "Cash on delivery, or pay at the counter when you pick up." },
];

export function HowItWorks() {
  return (
    <section aria-labelledby="how-title" className="bg-cream py-20 sm:py-24">
      <div className="container-x">
        <h2 id="how-title" className="display text-center text-4xl sm:text-5xl">
          Ordering is <em className="text-rose">easy</em>
        </h2>
        <ol className="mt-12 grid gap-5 md:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <Reveal
              as="li"
              key={title}
              delay={i * 0.1}
              className="relative rounded-[1.75rem] border border-charcoal/10 bg-white p-7"
            >
              <span className="absolute top-6 right-7 font-display text-5xl text-charcoal/8">0{i + 1}</span>
              <span className="flex size-14 items-center justify-center rounded-2xl bg-charcoal text-gold">
                <Icon className="size-6" strokeWidth={1.6} aria-hidden="true" />
              </span>
              <h3 className="mt-6 font-display text-2xl">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-charcoal/60">{text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
