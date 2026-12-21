"use client";

import { usePathname } from "next/navigation";
import { LINKS } from "@/lib/constants";
import { WhatsAppIcon } from "@/components/shared/Icons";
import { useCartBarVisible } from "@/components/shop/CartBar";
import { cn } from "@/lib/utils";

/** Pages with their own sticky action bar, where a floating button would cover it. */
const HIDE_ON = ["/cart", "/checkout", "/login", "/register"];

/** Floating WhatsApp shortcut. */
export function WhatsAppButton() {
  const pathname = usePathname();
  const cartBar = useCartBarVisible();
  if (HIDE_ON.some((p) => pathname.startsWith(p))) return null;
  return (
    <a
      href={LINKS.whatsapp}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Partner's Cafe on WhatsApp (opens in a new tab)"
      className={cn(
        "group fixed right-3 z-40 flex size-13 items-center justify-center rounded-full bg-[#25D366] text-white transition-transform duration-500 ease-premium hover:scale-105 sm:right-6 lg:right-7 lg:bottom-7 lg:size-14",
        "bottom-[calc(4.9rem+env(safe-area-inset-bottom))]",
        // On phones and tablets the cart bar takes this spot, so the button steps aside
        cartBar && "max-lg:hidden",
      )}
    >
      <span
        className="absolute inset-0 animate-ping rounded-full bg-[#25D366] opacity-20 motion-reduce:hidden"
        aria-hidden="true"
      />
      <WhatsAppIcon className="relative size-7" />
    </a>
  );
}
