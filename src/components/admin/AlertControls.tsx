"use client";

import { Bell, BellRing, Monitor, Smartphone, Volume2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AlarmPrefs } from "@/components/admin/useOrderAlarm";
import { Switch } from "@/components/admin/ui";

type Alarm = {
  prefs: AlarmPrefs;
  armed: boolean;
  test: () => void;
  setPrefs: (p: Partial<AlarmPrefs>) => void;
  enableNotifications: () => Promise<boolean>;
};

const LEVELS: Array<{ v: AlarmPrefs["volume"]; label: string }> = [
  { v: 1, label: "Normal" },
  { v: 2, label: "Loud" },
  { v: 3, label: "Very loud" },
  { v: 4, label: "Max" },
];

/** New-order alert settings: sound on/off, loudness, test, desktop notifications, keep screen on. */
export function AlertControls({ alarm }: { alarm: Alarm }) {
  const { prefs } = alarm;
  return (
    <div className="space-y-4 text-sm">
      <div className="flex items-center justify-between gap-4">
        <span className="flex items-center gap-2 font-semibold">
          <Volume2 className="size-4" aria-hidden="true" /> New-order sound
        </span>
        <Switch checked={prefs.enabled} onChange={(v) => alarm.setPrefs({ enabled: v })} label="New-order sound" />
      </div>
      <div>
        <p className="mb-2 text-xs font-semibold text-muted">Loudness</p>
        <div role="radiogroup" aria-label="Loudness" className="grid grid-cols-4 gap-1.5">
          {LEVELS.map(({ v, label }) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={prefs.volume === v}
              onClick={() => alarm.setPrefs({ volume: v })}
              className={cn(
                "rounded-lg border px-1 py-2 text-xs font-semibold",
                prefs.volume === v ? "border-coral bg-coral/15" : "border-line hover:border-white/30",
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted">Also turn your device volume up fully. Use speakers for the counter.</p>
      </div>
      <button
        type="button"
        onClick={alarm.test}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-coral py-2.5 font-bold text-white hover:bg-coral-600"
      >
        <BellRing className="size-4" aria-hidden="true" /> Test sound
      </button>
      <div className="flex items-center justify-between gap-4 border-t border-line pt-4">
        <span className="flex items-center gap-2">
          <Bell className="size-4" aria-hidden="true" /> Desktop notifications
        </span>
        <Switch
          checked={prefs.notify}
          onChange={async (v) => {
            if (v) await alarm.enableNotifications();
            else alarm.setPrefs({ notify: false });
          }}
          label="Desktop notifications"
        />
      </div>
      <div className="flex items-center justify-between gap-4">
        <span className="flex items-center gap-2">
          <Monitor className="size-4" aria-hidden="true" /> Keep screen on
        </span>
        <Switch checked={prefs.keepAwake} onChange={(v) => alarm.setPrefs({ keepAwake: v })} label="Keep screen on" />
      </div>
      <p className="flex gap-2 text-xs text-muted">
        <Smartphone className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" /> Phones also vibrate. Keep this tab open:
        browsers can&apos;t ring from a closed tab.
      </p>
    </div>
  );
}
