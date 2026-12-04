import Image from "next/image";
import type { MenuListSection, MenuMatrixSection, MenuSection, Price } from "@/types";
import { cn, formatPrice } from "@/lib/utils";
import { DietMark } from "@/components/shared/DietMark";
import { Reveal } from "@/components/shared/Reveal";
import { BrandArcs } from "@/components/shared/Icons";

function countItems(section: MenuSection) {
  return section.kind === "matrix"
    ? section.rows.length * section.styles.length
    : section.groups.flatMap((g) => g.items).filter((i) => !i.hidden).length;
}

function InlinePrice({ price }: { price: Price }) {
  if (typeof price === "object") {
    return (
      <>
        <span className="sr-only">Half </span>
        {formatPrice(price.half)}
        <span className="mx-1 text-charcoal/30" aria-hidden="true">
          /
        </span>
        <span className="sr-only">, Full </span>
        {formatPrice(price.full)}
      </>
    );
  }
  return <>{formatPrice(price)}</>;
}

/** Price shown as a pill; half / full prices get two labelled halves. */
function PricePill({ price }: { price: Price }) {
  if (typeof price === "object") {
    return (
      <span className="flex shrink-0 overflow-hidden rounded-xl border border-gold/40 text-center tabular-nums">
        <span className="flex flex-col px-3 py-1.5">
          <span className="text-[0.6rem] font-semibold tracking-widest text-charcoal/45 uppercase">Half</span>
          <span className="text-sm font-bold">{formatPrice(price.half)}</span>
        </span>
        <span className="flex flex-col bg-gold/15 px-3 py-1.5">
          <span className="text-[0.6rem] font-semibold tracking-widest text-gold-700 uppercase">Full</span>
          <span className="text-sm font-bold">{formatPrice(price.full)}</span>
        </span>
      </span>
    );
  }
  return (
    <span className="shrink-0 rounded-xl bg-gold/15 px-4 py-2.5 text-sm font-bold tabular-nums">
      {formatPrice(price)}
    </span>
  );
}

function SectionBanner({ section, index }: { section: MenuSection; index: number }) {
  const number = String(index + 1).padStart(2, "0");
  const count = countItems(section);
  return (
    <div
      className={cn(
        "grain relative isolate flex min-h-64 items-end overflow-hidden rounded-[2.5rem] bg-charcoal p-7 text-cream sm:min-h-80 sm:p-12",
      )}
    >
      {section.image ? (
        <>
          <Image
            src={section.image.src}
            alt={section.image.alt}
            fill
            sizes="(min-width: 1280px) 1200px, 100vw"
            placeholder="blur"
            className="-z-10 object-cover"
            style={{ objectPosition: section.image.position }}
          />
          <span
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-gradient-to-t from-charcoal via-charcoal/75 to-charcoal/30 sm:bg-gradient-to-r sm:from-charcoal/95 sm:via-charcoal/60 sm:to-transparent"
          />
        </>
      ) : (
        <BrandArcs
          className="pointer-events-none absolute -top-16 -right-16 -z-10 size-96 text-gold/20"
          strokeWidth={1.2}
        />
      )}
      <div className="max-w-xl">
        <p className="flex items-center gap-3 text-xs font-semibold tracking-[0.25em] text-gold uppercase">
          <span className="font-display text-base tracking-normal">{number}</span>
          <span className="h-px w-8 bg-gold/60" />
          {count} options
        </p>
        <h2 id={`${section.id}-title`} className="display mt-4 text-5xl leading-[1] sm:text-6xl">
          {section.title}
        </h2>
        {section.blurb && <p className="mt-4 leading-relaxed text-cream/75">{section.blurb}</p>}
        {section.subtitle && (
          <p className="mt-5 inline-flex rounded-full border border-cream/25 px-4 py-1.5 text-xs font-semibold tracking-wide text-cream/80">
            {section.subtitle}
          </p>
        )}
      </div>
    </div>
  );
}

function MatrixSection({ section }: { section: MenuMatrixSection }) {
  const single = new Set(section.singlePriceStyles ?? []);
  return (
    <>
      {/* Desktop / tablet table */}
      <div className="mt-6 hidden overflow-hidden rounded-[2rem] border border-charcoal/10 bg-white shadow-[0_30px_60px_-45px_rgba(33,30,29,0.5)] md:block">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">{section.title} prices in rupees, half / full</caption>
          <thead>
            <tr className="border-b border-charcoal/10 bg-cream-200/70">
              <th scope="col" className="px-6 py-5 text-xs font-semibold tracking-[0.2em] text-charcoal/50 uppercase">
                Filling
              </th>
              {section.styles.map((style) => (
                <th key={style} scope="col" className="px-3 py-5 text-center whitespace-nowrap">
                  <span className="font-display text-lg">{style}</span>
                  <span className="block text-[0.65rem] font-semibold tracking-wider text-gold-700 uppercase">
                    {single.has(style) ? "Full only" : "Half / Full"}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {section.rows.map((row) => (
              <tr
                key={row.name}
                data-diet={row.diet}
                data-name={`${row.name} ${section.title}`}
                className="group border-t border-charcoal/6 transition-colors first:border-t-0 hover:bg-gold/8"
              >
                <th scope="row" className="px-6 py-5">
                  <span className="flex items-center gap-3 font-display text-xl font-normal">
                    <DietMark diet={row.diet} />
                    {row.name}
                  </span>
                </th>
                {row.prices.map((p, i) => (
                  <td
                    key={section.styles[i]}
                    className={cn(
                      "px-3 py-5 text-center font-semibold whitespace-nowrap tabular-nums",
                      single.has(section.styles[i]) ? "text-gold-700" : "text-charcoal/80",
                    )}
                  >
                    <InlinePrice price={p} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <ul className="mt-6 space-y-3 md:hidden">
        {section.rows.map((row) => (
          <li
            key={row.name}
            data-diet={row.diet}
            data-name={`${row.name} ${section.title}`}
            className="rounded-[1.75rem] border border-charcoal/10 bg-white p-5"
          >
            <p className="flex items-center gap-3 font-display text-2xl">
              <DietMark diet={row.diet} />
              {row.name}
            </p>
            <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
              {row.prices.map((p, i) => (
                <div
                  key={section.styles[i]}
                  className={cn(
                    "flex flex-col rounded-xl px-3 py-2",
                    single.has(section.styles[i]) ? "bg-gold/15" : "bg-cream-200/60",
                  )}
                >
                  <dt className="text-xs text-charcoal/55">
                    {section.styles[i]}
                    {single.has(section.styles[i]) && " · full"}
                  </dt>
                  <dd className="font-semibold tabular-nums">
                    <InlinePrice price={p} />
                  </dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
}

function ListSection({ section }: { section: MenuListSection }) {
  return (
    <div className="mt-6 space-y-10">
      {section.groups.map((group, gi) => {
        const items = group.items.filter((item) => !item.hidden);
        if (items.length === 0) return null;
        return (
          <div key={group.title ?? gi} data-menu-group>
            {group.title && (
              <h3 className="mb-4 flex items-center gap-4 font-display text-2xl">
                {group.title}
                <span className="h-px flex-1 bg-charcoal/10" aria-hidden="true" />
                <span className="font-sans text-xs font-semibold tracking-widest text-charcoal/40 uppercase">
                  {items.length} items
                </span>
              </h3>
            )}
            <ul className="grid gap-3 md:grid-cols-2">
              {items.map((item) => (
                <li
                  key={item.name}
                  data-diet={item.diet}
                  data-name={`${item.name} ${item.tag ?? ""}`}
                  className="group flex items-center gap-4 rounded-[1.25rem] border border-charcoal/8 bg-white px-5 py-4 transition-all duration-500 ease-premium hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-[0_18px_40px_-28px_rgba(33,30,29,0.6)]"
                >
                  {item.diet && <DietMark diet={item.diet} />}
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold transition-colors group-hover:text-rose">{item.name}</span>
                    {item.tag && (
                      <span className="mt-1 inline-block text-[0.65rem] font-semibold tracking-widest text-charcoal/45 uppercase">
                        {item.tag}
                      </span>
                    )}
                  </span>
                  <PricePill price={item.price} />
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

export function MenuSections({ sections }: { sections: MenuSection[] }) {
  return (
    <div className="space-y-20 sm:space-y-28">
      {sections.map((section, i) => (
        <section key={section.id} id={section.id} data-menu-section aria-labelledby={`${section.id}-title`}>
          <Reveal>
            <SectionBanner section={section} index={i} />
          </Reveal>
          {section.kind === "matrix" ? <MatrixSection section={section} /> : <ListSection section={section} />}
          {section.note && <p className="mt-6 text-sm text-charcoal/55">{section.note}</p>}
        </section>
      ))}
    </div>
  );
}
