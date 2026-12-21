"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createPersistentStore } from "@/lib/storage";
import { useStore } from "@/hooks/useShop";
import type { Order } from "@/types/shop";

export type AlarmPrefs = {
  enabled: boolean;
  /** 1 = normal, 2 = loud, 3 = very loud (default), 4 = maximum */
  volume: 1 | 2 | 3 | 4;
  notify: boolean;
  keepAwake: boolean;
};

export const alarmPrefs = createPersistentStore<AlarmPrefs>("admin-alarm", {
  enabled: true,
  volume: 3,
  notify: false,
  keepAwake: true,
});

const LEVELS: Record<AlarmPrefs["volume"], { gain: number; wave: OscillatorType; repeat: number }> = {
  1: { gain: 0.35, wave: "sine", repeat: 2 },
  2: { gain: 0.6, wave: "triangle", repeat: 3 },
  3: { gain: 0.9, wave: "square", repeat: 4 },
  4: { gain: 1, wave: "sawtooth", repeat: 5 },
};

/**
 * Loud, alarm-style ring: fast alternating high tones (like a restaurant
 * order printer / phone alarm), pushed through a compressor so it's as loud
 * as the device allows without crackling.
 */
function ring(ctx: AudioContext, volume: AlarmPrefs["volume"]) {
  const { gain, wave, repeat } = LEVELS[volume];
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -10;
  comp.knee.value = 0;
  comp.ratio.value = 12;
  comp.attack.value = 0.002;
  comp.release.value = 0.1;
  const master = ctx.createGain();
  master.gain.value = gain;
  comp.connect(master).connect(ctx.destination);

  const start = ctx.currentTime + 0.02;
  for (let i = 0; i < repeat * 2; i++) {
    const t = start + i * 0.16;
    const freq = i % 2 === 0 ? 1318 : 1760; // E6 / A6: cuts through kitchen noise
    for (const detune of [0, 7]) {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = wave;
      osc.frequency.value = freq;
      osc.detune.value = detune;
      env.gain.setValueAtTime(0.0001, t);
      env.gain.exponentialRampToValueAtTime(0.9, t + 0.01);
      env.gain.setValueAtTime(0.9, t + 0.11);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      osc.connect(env).connect(comp);
      osc.start(t);
      osc.stop(t + 0.15);
    }
  }
}

/**
 * Rings repeatedly while any order is waiting for the cafe ("Order placed"),
 * until each one is accepted or cancelled. Also: desktop notifications for
 * each new order, phone vibration, flashing tab title, and keeping the
 * screen awake on the counter tablet.
 *
 * Browsers only allow sound after a tap, so `armed` is false until the admin
 * presses "Turn on sound" once per page load.
 */
export function useOrderAlarm(waiting: Order[]) {
  const prefs = useStore(alarmPrefs);
  const router = useRouter();
  const ctxRef = useRef<AudioContext | null>(null);
  const seen = useRef<Set<string> | null>(null);
  const [armed, setArmed] = useState(false);
  const pending = waiting.length;

  const arm = useCallback(async () => {
    try {
      if (!ctxRef.current) ctxRef.current = new AudioContext();
      await ctxRef.current.resume();
      const ok = ctxRef.current.state === "running";
      setArmed(ok);
      alarmPrefs.set((p) => ({ ...p, enabled: true }));
      return ok;
    } catch {
      setArmed(false);
      return false;
    }
  }, []);

  const test = useCallback(async () => {
    if (await arm()) ring(ctxRef.current!, alarmPrefs.get().volume);
  }, [arm]);

  const setPrefs = useCallback((patch: Partial<AlarmPrefs>) => alarmPrefs.set((p) => ({ ...p, ...patch })), []);

  const enableNotifications = useCallback(async () => {
    if (!("Notification" in window)) return false;
    const result = await Notification.requestPermission();
    alarmPrefs.set((p) => ({ ...p, notify: result === "granted" }));
    return result === "granted";
  }, []);

  // Ring every 2.5 s while orders are waiting.
  useEffect(() => {
    const ctx = ctxRef.current;
    if (!prefs.enabled || !armed || !ctx || pending === 0) return;
    const go = () => {
      ring(ctx, prefs.volume);
      navigator.vibrate?.([400, 150, 400, 150, 400]);
    };
    go();
    const id = window.setInterval(go, 2500);
    return () => window.clearInterval(id);
  }, [prefs.enabled, prefs.volume, armed, pending]);

  // Desktop notification for each order we haven't seen yet.
  useEffect(() => {
    if (seen.current === null) {
      seen.current = new Set(waiting.map((o) => o.id));
      return;
    }
    const fresh = waiting.filter((o) => !seen.current!.has(o.id));
    fresh.forEach((o) => seen.current!.add(o.id));
    if (!prefs.notify || !("Notification" in window) || Notification.permission !== "granted") return;
    for (const o of fresh) {
      const n = new Notification(`New order ${o.id}`, {
        body: `${o.contact.name} · ${o.items.reduce((s, i) => s + i.qty, 0)} items · ₹${o.totals.grandTotal} · ${o.fulfilment === "delivery" ? "Delivery" : "Pickup"}`,
        tag: o.id,
        requireInteraction: true,
      });
      n.onclick = () => {
        window.focus();
        router.push("/admin/orders?tab=new");
      };
    }
  }, [waiting, prefs.notify, router]);

  // Flash the tab title.
  useEffect(() => {
    if (pending === 0) return;
    const base = document.title;
    let on = false;
    const id = window.setInterval(() => {
      on = !on;
      document.title = on ? `🔔 (${pending}) NEW ORDER${pending > 1 ? "S" : ""}` : base;
    }, 800);
    return () => {
      window.clearInterval(id);
      document.title = base;
    };
  }, [pending]);

  // Keep the screen on (counter tablet) while the dashboard is open.
  useEffect(() => {
    if (!prefs.keepAwake || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let cancelled = false;
    const request = async () => {
      try {
        lock = await navigator.wakeLock.request("screen");
      } catch {
        lock = null;
      }
      if (cancelled) void lock?.release();
    };
    void request();
    const onVisible = () => document.visibilityState === "visible" && void request();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisible);
      void lock?.release();
    };
  }, [prefs.keepAwake]);

  return { prefs, armed, arm, test, setPrefs, enableNotifications };
}
