"use client";

import { useRef } from "react";
import Image from "next/image";
import { useReducedMotion, useScroll, useTransform } from "framer-motion";
import * as m from "framer-motion/m";
import type { SiteImage } from "@/types";
import { cn } from "@/lib/utils";

type ParallaxImageProps = {
  image: SiteImage;
  sizes: string;
  className?: string;
  imageClassName?: string;
  priority?: boolean;
  /** Max vertical drift in pixels. */
  strength?: number;
};

/** Image that drifts gently as the page scrolls. Disabled for reduced-motion users. */
export function ParallaxImage({
  image,
  sizes,
  className,
  imageClassName,
  priority,
  strength = 40,
}: ParallaxImageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-strength, strength]);

  return (
    <div ref={ref} className={cn("relative overflow-hidden", className)}>
      <m.div style={{ y }} className="absolute -inset-y-12 inset-x-0">
        <Image
          src={image.src}
          alt={image.alt}
          fill
          priority={priority}
          sizes={sizes}
          placeholder="blur"
          className={cn("object-cover", imageClassName)}
        />
      </m.div>
    </div>
  );
}
