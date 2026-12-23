import { Reveal } from "@/components/shared/Reveal";
import { OutletExplorer } from "@/components/shared/OutletExplorer";

export function LocationSection() {
  return (
    <section id="visit" className="bg-night pb-24 sm:pb-32 mt-6" aria-labelledby="location-title">
      <div className="container-x">
        <Reveal>
          <OutletExplorer headingId="location-title" />
        </Reveal>
      </div>
    </section>
  );
}
