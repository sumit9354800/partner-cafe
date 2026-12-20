import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "coral" | "outline-light" | "outline-dark" | "dark" | "ghost-light";
type Size = "md" | "lg";

const base =
  "group relative inline-flex items-center justify-center gap-2.5 rounded-xl font-display font-bold transition-all duration-300 focus-visible:outline-coral active:scale-[0.98]";

/** coral = primary action (Order, Add to cart). Everything else stays neutral. */
const variants: Record<Variant, string> = {
  coral: "bg-coral text-white hover:bg-coral-600",
  dark: "border border-line bg-elevated text-white hover:border-coral",
  "outline-light": "border border-white/25 text-white hover:border-coral hover:text-coral-300",
  "outline-dark": "border border-white/25 text-white hover:border-coral hover:text-coral-300",
  "ghost-light": "text-white/90 hover:text-coral-300",
};

const sizes: Record<Size, string> = {
  md: "px-5 py-3 text-[0.95rem]",
  lg: "px-7 py-4 text-base",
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
  variant = "coral",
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
