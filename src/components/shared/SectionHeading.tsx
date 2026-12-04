import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/shared/Reveal";

type SectionHeadingProps = {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  tone?: "light" | "dark";
  as?: "h1" | "h2";
  className?: string;
};

/** Consistent section heading: eyebrow, display title and optional intro copy. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "dark",
  as: Tag = "h2",
  className,
}: SectionHeadingProps) {
  const onDark = tone === "light";
  return (
    <Reveal className={cn("max-w-3xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && (
        <p
          className={cn("eyebrow mb-5", onDark ? "text-gold" : "text-gold-700", align === "center" && "justify-center")}
        >
          {eyebrow}
        </p>
      )}
      <Tag
        className={cn(
          "display text-[2.4rem] leading-[1.05] sm:text-5xl lg:text-[3.6rem]",
          onDark ? "text-cream" : "text-charcoal",
        )}
      >
        {title}
      </Tag>
      {description && (
        <p
          className={cn(
            "mt-6 text-base leading-relaxed sm:text-lg",
            onDark ? "text-cream/70" : "text-charcoal/70",
            align === "center" && "mx-auto max-w-2xl",
          )}
        >
          {description}
        </p>
      )}
    </Reveal>
  );
}
