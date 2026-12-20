"use client";

import Link from "next/link";
import { ArrowRight, Bike, Clock3, Banknote } from "lucide-react";
import { FulfilmentSwitch } from "@/components/shop/FulfilmentSwitch";
import { Reveal } from "@/components/shared/Reveal";

/** "Start your order" panel that overlaps the hero. */
export function OrderStarter() {
  return (
    <section aria-labelledby="start-title" className="relative z-10 -mt-14 sm:-mt-20">
      <div className="container-x">
        <Reveal className="grid gap-6 rounded-[2rem] border border-line bg-surface p-6 sm:p-8 lg:grid-cols-[1fr_22rem_auto] lg:items-center lg:gap-10">
          <div>
            <p className="eyebrow text-coral">Order online</p>
            <h2 id="start-title" className="display mt-3 text-3xl sm:text-4xl">
              Start your order
            </h2>
            <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
              <li className="flex items-center gap-1.5">
                <Bike className="size-4 text-coral" aria-hidden="true" /> Delivery or pickup
              </li>
              <li className="flex items-center gap-1.5">
                <Banknote className="size-4 text-coral" aria-hidden="true" /> Cash on delivery
              </li>
              <li className="flex items-center gap-1.5">
                <Clock3 className="size-4 text-coral" aria-hidden="true" /> Track your order live
              </li>
            </ul>
          </div>
          <FulfilmentSwitch />
          <Link
            href="/menu"
            className="group flex h-14 items-center justify-center gap-2 rounded-2xl bg-coral px-8 font-bold text-white transition-colors hover:bg-coral-600"
          >
            Browse menu
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
