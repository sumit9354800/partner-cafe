/**
 * Tiny persistent stores on top of localStorage, made for React's
 * useSyncExternalStore. Each store keeps a cached snapshot so React gets the
 * same reference until the value really changes, and stays in sync across tabs.
 */

export type PersistentStore<T> = {
  get: () => T;
  getServer: () => T;
  set: (next: T | ((prev: T) => T)) => void;
  subscribe: (listener: () => void) => () => void;
};

const PREFIX = "pc:";

export function createPersistentStore<T>(key: string, initial: T): PersistentStore<T> {
  const storageKey = PREFIX + key;
  let cache: T | undefined;
  const listeners = new Set<() => void>();

  const read = (): T => {
    if (typeof window === "undefined") return initial;
    try {
      const raw = window.localStorage.getItem(storageKey);
      return raw ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  };

  const get = () => {
    if (cache === undefined) cache = read();
    return cache;
  };

  const emit = () => listeners.forEach((l) => l());

  const set = (next: T | ((prev: T) => T)) => {
    const value = typeof next === "function" ? (next as (prev: T) => T)(get()) : next;
    cache = value;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(value));
    } catch {
      // Storage full or blocked (private mode): keep the in-memory value.
    }
    emit();
  };

  const onStorage = (e: StorageEvent) => {
    if (e.key !== storageKey) return;
    cache = read();
    emit();
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    if (listeners.size === 1 && typeof window !== "undefined") window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      if (listeners.size === 0 && typeof window !== "undefined") window.removeEventListener("storage", onStorage);
    };
  };

  return { get, getServer: () => initial, set, subscribe };
}

/** Random id that is good enough for client-side records. */
export function uid(prefix = "") {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return prefix + Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Simulated network delay so the UI behaves like it will with a real API. */
export function delay(ms = 450) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
