import Image from "next/image";
import type { MenuListSection, MenuMatrixSection, MenuSection, Price } from "@/types";
import { formatPrice } from "@/lib/utils";
import { DietMark } from "@/components/shared/DietMark";
import { Reveal } from "@/components/shared/Reveal";

function PriceText({ price, className }: { price: Price; className?: string }) {
  if (typeof price === "object") {
    return (
      <span className={className}>
        <span className="sr-only">Half </span>
        {formatPrice(price.half)}
        <span className="mx-1 text-charcoal/30" aria-hidden="true">
          /
        </span>
        <span className="sr-only">, Full </span>
        {formatPrice(price.full)}
      </span>
    );
  }
  return <span className={className}>{formatPrice(price)}</span>;
}

function SectionHeader({ section, index }: { section: MenuSection; index: number }) {
  return (
    <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <p className="font-display text-sm text-gold-700">{String(index + 1).padStart(2, "0")}</p>
        <h2 id={`${section.id}-title`} className="display mt-2 text-4xl sm:text-5xl">
          {section.title}
        </h2>
        {section.subtitle && (
          <p className="mt-3 text-sm font-medium tracking-wide text-charcoal/55">{section.subtitle}</p>
        )}
      </div>
      {section.image && (
        <div className="relative hidden h-36 w-72 shrink-0 overflow-hidden rounded-[1.5rem] lg:block">
          <Image
            src={section.image.src}
            alt={section.image.alt}
            fill
            sizes="288px"
            placeholder="blur"
            className="object-cover"
          />
        </div>
      )}
    </div>
  );
}

function MatrixSection({ section }: { section: MenuMatrixSection }) {
  const single = new Set(section.singlePriceStyles ?? []);
  return (
    <>
      {/* Desktop / tablet table */}
      <div className="mt-10 hidden overflow-hidden rounded-[1.75rem] border border-charcoal/10 bg-white/60 md:block">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">{section.title} prices in rupees, half / full</caption>
          <thead>
            <tr className="bg-charcoal text-cream">
              <th scope="col" className="px-6 py-4 font-semibold">
                Filling
              </th>
              {section.styles.map((style) => (
                <th key={style} scope="col" className="px-4 py-4 text-center font-semibold whitespace-nowrap">
                  {style}
                  {single.has(style) && <span className="block text-[0.65rem] font-normal text-gold">Full only</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {section.rows.map((row) => (
              <tr
                key={row.name}
                data-diet={row.diet}
                className="border-t border-charcoal/8 transition-colors hover:bg-gold/10"
              >
                <th scope="row" className="px-6 py-4 font-semibold">
                  <span className="flex items-center gap-3">
                    <DietMark diet={row.diet} />
                    {row.name}
                  </span>
                </th>
                {row.prices.map((p, i) => (
                  <td
                    key={section.styles[i]}
                    className="px-4 py-4 text-center whitespace-nowrap tabular-nums text-charcoal/80"
                  >
                    <PriceText price={p} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <ul className="mt-8 space-y-4 md:hidden">
        {section.rows.map((row) => (
          <li
            key={row.name}
            data-diet={row.diet}
            className="rounded-[1.5rem] border border-charcoal/10 bg-white/60 p-5"
          >
            <p className="flex items-center gap-3 font-display text-2xl">
              <DietMark diet={row.diet} />
              {row.name}
            </p>
            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              {row.prices.map((p, i) => (
                <div key={section.styles[i]} className="flex flex-col border-t border-charcoal/8 pt-2">
                  <dt className="text-xs text-charcoal/55">
                    {section.styles[i]}
                    {single.has(section.styles[i]) && " (full)"}
                  </dt>
                  <dd className="font-semibold tabular-nums">
                    <PriceText price={p} />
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
    <div className="mt-10 space-y-12">
      {section.groups.map((group, gi) => {
        const items = group.items.filter((item) => !item.hidden);
        if (items.length === 0) return null;
        return (
          <div key={group.title ?? gi}>
            {group.title && (
              <h3 className="mb-5 text-xs font-semibold tracking-[0.25em] text-gold-700 uppercase">{group.title}</h3>
            )}
            <ul className="grid gap-x-14 md:grid-cols-2">
              {items.map((item) => (
                <li
                  key={item.name}
                  data-diet={item.diet}
                  className="group flex items-baseline gap-3 border-b border-charcoal/10 py-4"
                >
                  {item.diet && <DietMark diet={item.diet} className="translate-y-0.5" />}
                  <span className="font-medium transition-colors group-hover:text-rose">{item.name}</span>
                  {item.tag && (
                    <span className="rounded-full bg-charcoal/5 px-2 py-0.5 text-[0.65rem] font-semibold tracking-wide text-charcoal/55 uppercase">
                      {item.tag}
                    </span>
                  )}
                  <span
                    aria-hidden="true"
                    className="mx-1 flex-1 translate-y-[-3px] border-b border-dotted border-charcoal/25"
                  />
                  <PriceText price={item.price} className="font-semibold whitespace-nowrap tabular-nums" />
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
    <div className="space-y-24 sm:space-y-32">
      {sections.map((section, i) => (
        <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`}>
          <Reveal>
            <SectionHeader section={section} index={i} />
          </Reveal>
          {section.kind === "matrix" ? <MatrixSection section={section} /> : <ListSection section={section} />}
          {section.note && <p className="mt-6 text-sm text-charcoal/55">{section.note}</p>}
        </section>
      ))}
    </div>
  );
}
