"use client";

import { usePathname } from "next/navigation";
import { LINKS } from "@/lib/constants";
import { WhatsAppIcon } from "@/components/shared/Icons";

/** Pages with their own sticky action bar, where a floating button would cover it. */
const HIDE_ON = ["/cart", "/checkout", "/login", "/register"];

/** Floating WhatsApp shortcut. */
export function WhatsAppButton() {
  const pathname = usePathname();
  if (HIDE_ON.some((p) => pathname.startsWith(p))) return null;
  return (
    <a
      href={LINKS.whatsapp}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Partner's Cafe on WhatsApp (opens in a new tab)"
      className="group fixed right-3 bottom-[4.9rem] z-40 flex size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_12px_30px_-8px_rgba(0,0,0,0.45)] transition-transform duration-500 ease-premium hover:scale-105 lg:right-7 lg:bottom-7"
    >
      <span
        className="absolute inset-0 animate-ping rounded-full bg-[#25D366] opacity-20 motion-reduce:hidden"
        aria-hidden="true"
      />
      <WhatsAppIcon className="relative size-7" />
    </a>
  );
}
