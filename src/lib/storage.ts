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

/* ------------------------------ Server data -------------------------------- */

export type RemoteState<T> = {
  data: T;
  /** True after the first answer from the server (or once we know we're logged out). */
  loaded: boolean;
  error?: string;
};

export type RemoteStore<T> = PersistentStore<RemoteState<T>> & {
  /** Asks the server again now. Calls made at the same time share one request. */
  refresh: () => Promise<void>;
  /** Updates the local copy straight away (after a successful change, or optimistically). */
  setData: (next: T | ((prev: T) => T)) => void;
  /** Back to the empty value, e.g. after logging out. */
  reset: () => void;
  /**
   * Fills the store with data the server already rendered the page with, so the
   * first paint shows real data and no request is needed straight away.
   */
  seed: (data: T) => void;
};

type LoadResult<T> = { ok: true; data: T } | { ok: false; error: string; status?: number };

/**
 * In-memory store for data that lives on the server. It loads when the first
 * component starts using it, refreshes every `pollMs` while in use (and when
 * the tab comes back into view), and shares one copy between all components.
 */
export function createRemoteStore<T>(opts: {
  load: (prev: T) => Promise<LoadResult<T>>;
  initial: T;
  /** Refresh interval while something is using the store. */
  pollMs?: number;
  /** Keep refreshing while the tab is in the background (the admin alarm needs this). */
  pollHidden?: boolean;
}): RemoteStore<T> {
  const empty: RemoteState<T> = { data: opts.initial, loaded: false };
  let state = empty;
  let seeded: RemoteState<T> | null = null;
  let lastLoad = 0;
  let inflight: Promise<void> | null = null;
  let timer: ReturnType<typeof setInterval> | undefined;
  const listeners = new Set<() => void>();

  const emit = () => listeners.forEach((l) => l());
  const set = (next: RemoteState<T> | ((prev: RemoteState<T>) => RemoteState<T>)) => {
    state = typeof next === "function" ? next(state) : next;
    emit();
  };

  const refresh = () => {
    if (!inflight) {
      inflight = opts
        .load(state.data)
        .then((res) => {
          lastLoad = Date.now();
          if (res.ok) set({ data: res.data, loaded: true });
          else if (res.status === 401) set({ data: opts.initial, loaded: true });
          else set((s) => ({ ...s, loaded: true, error: res.error }));
        })
        .finally(() => {
          inflight = null;
        });
    }
    return inflight;
  };

  const stale = () => Date.now() - lastLoad > Math.min(opts.pollMs ?? 30_000, 30_000);
  const onVisible = () => {
    if (document.visibilityState === "visible" && stale()) void refresh();
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    if (listeners.size === 1 && typeof window !== "undefined") {
      if (!state.loaded || stale()) void refresh();
      if (opts.pollMs)
        timer = setInterval(() => {
          if (opts.pollHidden || document.visibilityState === "visible") void refresh();
        }, opts.pollMs);
      document.addEventListener("visibilitychange", onVisible);
    }
    return () => {
      listeners.delete(listener);
      if (listeners.size === 0 && typeof window !== "undefined") {
        clearInterval(timer);
        document.removeEventListener("visibilitychange", onVisible);
      }
    };
  };

  return {
    get: () => state,
    getServer: () => seeded ?? empty,
    set,
    subscribe,
    refresh,
    setData: (next) =>
      set((s) => ({ ...s, loaded: true, data: typeof next === "function" ? (next as (p: T) => T)(s.data) : next })),
    reset: () => {
      lastLoad = 0;
      set({ data: opts.initial, loaded: true });
    },
    seed: (data) => {
      if (seeded?.data === data) return;
      seeded = { data, loaded: true };
      // Only fill an empty store: never replace newer data fetched in this tab
      if (!state.loaded) {
        state = seeded;
        lastLoad = Date.now();
      }
    },
  };
}

/** A read-only slice of another store (e.g. just the menu out of the shop data). */
export function deriveStore<S, T>(source: PersistentStore<S>, pick: (s: S) => T): PersistentStore<T> {
  let lastSource: S | undefined;
  let lastValue: T;
  let lastServerSource: S | undefined;
  let lastServerValue: T;
  const get = () => {
    const s = source.get();
    if (s !== lastSource) {
      lastSource = s;
      lastValue = pick(s);
    }
    return lastValue;
  };
  const getServer = () => {
    const s = source.getServer();
    if (s !== lastServerSource) {
      lastServerSource = s;
      lastServerValue = pick(s);
    }
    return lastServerValue;
  };
  return {
    get,
    getServer,
    set: () => {
      throw new Error("Derived stores are read-only");
    },
    subscribe: source.subscribe,
  };
}
