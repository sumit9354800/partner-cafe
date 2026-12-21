"use client";

import { useSyncExternalStore } from "react";

const subscribe = (cb: () => void) => {
  const id = window.setInterval(cb, 30_000);
  return () => window.clearInterval(id);
};
/** Rounded to the minute so the snapshot stays stable between ticks. */
const snapshot = () => Math.floor(Date.now() / 60_000) * 60_000;

/** Current time (to the minute), re-rendering every minute. Server render returns 0. */
export function useNow() {
  return useSyncExternalStore(subscribe, snapshot, () => 0);
}
