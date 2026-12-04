import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "gold" | "outline-light" | "outline-dark" | "dark" | "ghost-light";
type Size = "md" | "lg";

const base =
  "group relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-full font-semibold tracking-wide transition-all duration-500 ease-premium focus-visible:outline-gold active:scale-[0.98]";

const variants: Record<Variant, string> = {
  gold: "bg-gold text-charcoal shadow-[0_10px_30px_-12px_rgba(217,164,65,0.7)] hover:bg-gold-300 hover:shadow-[0_16px_40px_-14px_rgba(217,164,65,0.9)]",
  dark: "bg-charcoal text-cream hover:bg-charcoal-700",
  "outline-light": "border border-cream/30 text-cream hover:border-gold hover:text-gold",
  "outline-dark": "border border-charcoal/25 text-charcoal hover:border-charcoal hover:bg-charcoal hover:text-cream",
  "ghost-light": "text-cream/85 hover:text-gold",
};

const sizes: Record<Size, string> = {
  md: "px-6 py-3 text-sm",
  lg: "px-8 py-4 text-[0.95rem]",
};

type ButtonLinkProps = {
  href: string;
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
  icon?: ReactNode;
  /** Opens in a new tab with safe rel attributes. Auto-detected for http(s) links. */
  external?: boolean;
} & Omit<ComponentProps<"a">, "href" | "children" | "className">;

/** Link styled as a button. Internal routes use next/link; external links open safely in a new tab. */
export function ButtonLink({
  href,
  children,
  variant = "gold",
  size = "md",
  className,
  icon,
  external,
  ...rest
}: ButtonLinkProps) {
  const isExternal = external ?? /^https?:\/\//.test(href);
  const isProtocol = /^(tel|mailto):/.test(href);
  const classes = cn(base, variants[variant], sizes[size], className);
  const content = (
    <>
      <span className="relative z-10 inline-flex items-center gap-2.5">
        {icon}
        {children}
        {isExternal && !icon && (
          <ArrowUpRight
            className="size-4 transition-transform duration-500 ease-premium group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        )}
      </span>
    </>
  );

  if (isExternal) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes} {...rest}>
        {content}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }
  if (isProtocol) {
    return (
      <a href={href} className={classes} {...rest}>
        {content}
      </a>
    );
  }
  return (
    <Link href={href} className={classes} {...rest}>
      {content}
    </Link>
  );
}
