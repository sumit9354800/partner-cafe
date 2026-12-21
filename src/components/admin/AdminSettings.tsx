"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { LOCATIONS } from "@/lib/constants";
import { useSettings } from "@/hooks/useShop";
import { useAdmin } from "@/hooks/useAdmin";
import { changeAdminPassword, saveSettings } from "@/services/admin";
import type { ShopSettings } from "@/types/shop";
import { AdminPageHeader, Panel, Switch } from "@/components/admin/ui";
import { Field } from "@/components/shop/Field";
import { useToast } from "@/components/shop/Toaster";

type FeeKey = "deliveryFee" | "packagingFee" | "minOrderForDelivery" | "freeDeliveryAbove";

const FEES: Array<{ key: FeeKey; label: string; hint: string }> = [
  {
    key: "deliveryFee",
    label: "Delivery fee (₹)",
    hint: "Leave empty to show “Confirmed by cafe”. 0 = free delivery.",
  },
  { key: "packagingFee", label: "Packaging charge (₹)", hint: "Leave empty if you don't charge for packaging." },
  { key: "minOrderForDelivery", label: "Minimum order for delivery (₹)", hint: "Leave empty for no minimum." },
  { key: "freeDeliveryAbove", label: "Free delivery above (₹)", hint: "Leave empty for no free-delivery offer." },
];

export function AdminSettings() {
  const settings = useSettings();
  const toast = useToast();
  const [fees, setFees] = useState<Record<FeeKey, string>>(() => ({
    deliveryFee: settings.deliveryFee?.toString() ?? "",
    packagingFee: settings.packagingFee?.toString() ?? "",
    minOrderForDelivery: settings.minOrderForDelivery?.toString() ?? "",
    freeDeliveryAbove: settings.freeDeliveryAbove?.toString() ?? "",
  }));
  const [errors, setErrors] = useState<Partial<Record<FeeKey, string>>>({});

  const saveFees = async (e: FormEvent) => {
    e.preventDefault();
    const patch: Partial<ShopSettings> = {};
    const errs: typeof errors = {};
    for (const { key } of FEES) {
      const raw = fees[key].trim();
      if (raw === "") patch[key] = null;
      else if (!/^\d{1,5}$/.test(raw)) errs[key] = "Enter a whole number of rupees.";
      else patch[key] = Number(raw);
    }
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const res = await saveSettings(patch);
    toast(res.ok ? "Charges saved" : res.error, res.ok ? "success" : "error");
  };

  return (
    <>
      <AdminPageHeader title="Settings" subtitle="Changes apply to the website straight away." />
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Outlets taking online orders">
          <ul className="divide-y divide-line">
            {LOCATIONS.map((l) => {
              const open = settings.outletsOpen[l.id];
              return (
                <li key={l.id} className="flex items-center gap-4 py-4">
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{l.name}</span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-muted">
                      {l.full.replace(/, India$/, "")}
                    </span>
                  </span>
                  <span className={open ? "text-xs font-semibold text-veg" : "text-xs font-semibold text-nonveg"}>
                    {open ? "Open" : "Paused"}
                  </span>
                  <Switch
                    checked={open}
                    label={`${l.name} taking orders`}
                    onChange={(v) => {
                      void saveSettings({ outletsOpen: { ...settings.outletsOpen, [l.id]: v } }).then((res) =>
                        toast(
                          res.ok ? (v ? `${l.name} is taking orders` : `${l.name} paused`) : res.error,
                          res.ok ? "success" : "error",
                        ),
                      );
                    }}
                  />
                </li>
              );
            })}
          </ul>
          <p className="mt-2 text-xs text-muted">
            Pause an outlet when it&apos;s closed or too busy. Customers can still order from the other one.
          </p>
        </Panel>

        <Panel title="Charges">
          <form onSubmit={saveFees} noValidate className="space-y-4">
            {FEES.map((f) => (
              <Field
                key={f.key}
                label={f.label}
                inputMode="numeric"
                value={fees[f.key]}
                onChange={(e) => setFees((v) => ({ ...v, [f.key]: e.target.value }))}
                error={errors[f.key]}
                hint={f.hint}
              />
            ))}
            <button
              type="submit"
              className="h-12 rounded-xl bg-coral px-6 font-display font-bold text-white hover:bg-coral-600"
            >
              Save charges
            </button>
          </form>
        </Panel>

        <AdminPasswordPanel />
      </div>
    </>
  );
}

function AdminPasswordPanel() {
  const { admin } = useAdmin();
  const toast = useToast();
  const [v, setV] = useState({ current: "", next: "" });
  const [errors, setErrors] = useState<Partial<Record<"current" | "next", string>>>({});
  const [busy, setBusy] = useState(false);
  if (!admin) return null;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const res = await changeAdminPassword(admin.id, v.current, v.next);
    setBusy(false);
    if (res.ok) {
      toast("Password changed");
      setV({ current: "", next: "" });
      setErrors({});
    } else setErrors(res.field ? { [res.field]: res.error } : { current: res.error });
  };

  return (
    <Panel title="Admin account">
      <p className="mb-4 text-sm text-muted">
        {admin.name} · {admin.email}
      </p>
      <form onSubmit={submit} noValidate className="space-y-4">
        <Field
          label="Current password"
          type="password"
          value={v.current}
          onChange={(e) => setV((x) => ({ ...x, current: e.target.value }))}
          error={errors.current}
          autoComplete="current-password"
        />
        <Field
          label="New password"
          type="password"
          value={v.next}
          onChange={(e) => setV((x) => ({ ...x, next: e.target.value }))}
          error={errors.next}
          autoComplete="new-password"
        />
        <button
          type="submit"
          disabled={busy}
          className="inline-flex h-12 items-center gap-2 rounded-xl border border-line px-6 font-semibold hover:border-coral disabled:opacity-60"
        >
          {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          Change password
        </button>
      </form>
    </Panel>
  );
}
