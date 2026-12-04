"use client";

import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="flex min-h-[70svh] items-center bg-charcoal pt-32 pb-20 text-cream">
      <div className="container-x text-center">
        <p className="eyebrow justify-center text-gold">Something went wrong</p>
        <h1 className="display mt-6 text-5xl sm:text-6xl">We dropped a plate.</h1>
        <p className="mx-auto mt-5 max-w-md text-cream/65">Please try again — if it keeps happening, give us a call.</p>
        <button
          type="button"
          onClick={reset}
          className="mt-10 rounded-full bg-gold px-8 py-4 font-semibold text-charcoal transition-colors hover:bg-gold-300"
        >
          Try again
        </button>
      </div>
    </section>
  );
}
