"use client";

import { useMemo, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { describeCoupon, isExpired } from "@/lib/coupons";
import { rupees } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { useStore } from "@/hooks/useShop";
import { adminCouponsStore, adminOrdersStore } from "@/services/stores";
import { deleteCoupon, saveCoupon, toggleCoupon } from "@/services/coupons-admin";
import type { Coupon } from "@/types/shop";
import { AdminPageHeader, Switch } from "@/components/admin/ui";
import { FormSection, SidePanel } from "@/components/admin/menu/Modal";
import { Field } from "@/components/shop/Field";
import { useToast } from "@/components/shop/Toaster";

/** Coupon / offer codes the customer can apply at checkout. */
export function AdminOffers() {
  const coupons = useStore(adminCouponsStore).data;
  const orders = useStore(adminOrdersStore).data;
  const toast = useToast();
  const [editing, setEditing] = useState<Coupon | "new" | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);

  const usage = useMemo(() => {
    const m = new Map<string, { uses: number; given: number }>();
    for (const o of orders) {
      if (!o.coupon || o.status === "cancelled") continue;
      const u = m.get(o.coupon.code) ?? { uses: 0, given: 0 };
      m.set(o.coupon.code, { uses: u.uses + 1, given: u.given + o.coupon.discount });
    }
    return m;
  }, [orders]);

  return (
    <>
      <AdminPageHeader
        title="Offers"
        subtitle="Coupon codes customers can apply at checkout. Active offers also show on the website."
        actions={
          <button
            type="button"
            onClick={() => setEditing("new")}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-coral px-5 text-sm font-bold text-white hover:bg-coral-600"
          >
            <Plus className="size-4" aria-hidden="true" /> New offer
          </button>
        }
      />
      {coupons.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line p-10 text-center">
          <p className="font-semibold">No offers yet</p>
          <p className="mt-1 text-sm text-muted">Create a code like WELCOME50 or MOMO10 to bring customers back.</p>
        </div>
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2">
          {coupons.map((c) => {
            const expired = isExpired(c);
            const u = usage.get(c.code);
            return (
              <li
                key={c.id}
                className={cn(
                  "flex flex-col gap-3 rounded-2xl border bg-surface p-4 sm:p-5",
                  c.active && !expired ? "border-line" : "border-line opacity-70",
                )}
              >
                <span className="flex items-center gap-3">
                  <span className="min-w-0 truncate rounded-lg bg-coral px-3 py-1.5 font-display text-sm font-bold tracking-wider text-white">
                    {c.code}
                  </span>
                  <span className="min-w-0 flex-1 font-semibold">{describeCoupon(c)}</span>
                  <Switch checked={c.active} label={`${c.code} active`} onChange={(v) => void toggleCoupon(c.id, v)} />
                </span>
                {c.description && <span className="block text-sm text-muted">{c.description}</span>}
                <span className="flex flex-wrap items-end justify-between gap-3">
                  <span className="min-w-0 text-xs leading-relaxed text-muted">
                    {expired
                      ? "Expired"
                      : c.expiresOn
                        ? `Valid till ${new Date(c.expiresOn).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}`
                        : "No expiry"}
                    {c.oncePerCustomer ? " · once per customer" : ""} · used {u?.uses ?? 0}× · {rupees(u?.given ?? 0)}{" "}
                    given
                  </span>
                  <span className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      onClick={() => setEditing(c)}
                      aria-label={`Edit ${c.code}`}
                      className="flex size-10 items-center justify-center rounded-lg border border-line hover:border-coral"
                    >
                      <Pencil className="size-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm !== c.id) return setConfirm(c.id);
                        void deleteCoupon(c.id);
                        setConfirm(null);
                        toast(`${c.code} deleted`);
                      }}
                      onBlur={() => setConfirm(null)}
                      aria-label={confirm === c.id ? `Tap again to delete ${c.code}` : `Delete ${c.code}`}
                      className={cn(
                        "flex h-10 min-w-10 items-center justify-center rounded-lg border px-2.5",
                        confirm === c.id
                          ? "border-nonveg bg-nonveg text-white"
                          : "border-line text-nonveg hover:border-nonveg",
                      )}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                      {confirm === c.id && <span className="ml-1 text-xs font-bold">Sure?</span>}
                    </button>
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {editing && (
        <CouponEditor
          key={editing === "new" ? "new" : editing.id}
          coupon={editing === "new" ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}

function CouponEditor({ coupon, onClose }: { coupon?: Coupon; onClose: () => void }) {
  const toast = useToast();
  const [v, setV] = useState({
    code: coupon?.code ?? "",
    description: coupon?.description ?? "",
    type: coupon?.type ?? ("flat" as Coupon["type"]),
    value: coupon?.value?.toString() ?? "",
    maxDiscount: coupon?.maxDiscount?.toString() ?? "",
    minOrder: coupon?.minOrder?.toString() ?? "",
    expiresOn: coupon?.expiresOn ?? "",
    oncePerCustomer: coupon?.oncePerCustomer ?? false,
    active: coupon?.active ?? true,
  });
  const [error, setError] = useState<{ field?: string; message: string }>();
  const num = (s: string) => (s.trim() === "" ? null : Number(s.replace(/\D/g, "")));

  const [busy, setBusy] = useState(false);
  const save = async () => {
    if (busy) return;
    setBusy(true);
    const res = await saveCoupon({
      id: coupon?.id,
      code: v.code,
      description: v.description,
      type: v.type,
      value: num(v.value) ?? 0,
      maxDiscount: num(v.maxDiscount),
      minOrder: num(v.minOrder),
      expiresOn: v.expiresOn || null,
      oncePerCustomer: v.oncePerCustomer,
      active: v.active,
    });
    setBusy(false);
    if (!res.ok) return setError({ field: res.field, message: res.error });
    toast(coupon ? "Offer updated" : "Offer created");
    onClose();
  };

  const err = (f: string) => (error?.field === f ? error.message : undefined);

  return (
    <SidePanel
      title={coupon ? `Edit ${coupon.code}` : "New offer"}
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={save}
            disabled={busy}
            className="h-12 rounded-xl bg-coral px-7 font-display font-bold text-white hover:bg-coral-600 disabled:opacity-60"
          >
            {coupon ? "Save offer" : "Create offer"}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-12 rounded-xl px-5 font-semibold text-muted hover:text-white"
          >
            Cancel
          </button>
          {error && !error.field && <p className="w-full text-sm text-coral-300">{error.message}</p>}
        </>
      }
    >
      <FormSection title="Code">
        <div className="grid gap-4">
          <Field
            label="Coupon code"
            value={v.code}
            onChange={(e) => setV((x) => ({ ...x, code: e.target.value.toUpperCase() }))}
            error={err("code")}
            hint="e.g. WELCOME50 — letters and numbers only"
          />
          <Field
            label="Short description (optional)"
            value={v.description}
            onChange={(e) => setV((x) => ({ ...x, description: e.target.value }))}
            hint="e.g. On your first order"
          />
        </div>
      </FormSection>
      <FormSection title="Discount">
        <div role="radiogroup" aria-label="Discount type" className="mb-4 grid grid-cols-2 gap-2">
          {(
            [
              ["flat", "Flat ₹ off"],
              ["percent", "% off"],
            ] as const
          ).map(([t, label]) => (
            <button
              key={t}
              type="button"
              role="radio"
              aria-checked={v.type === t}
              onClick={() => setV((x) => ({ ...x, type: t }))}
              className={cn(
                "h-11 rounded-xl border text-sm font-semibold",
                v.type === t ? "border-coral bg-coral/10" : "border-line",
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label={v.type === "flat" ? "Amount off (₹)" : "Percent off (%)"}
            inputMode="numeric"
            value={v.value}
            onChange={(e) => setV((x) => ({ ...x, value: e.target.value }))}
            error={err("value")}
          />
          {v.type === "percent" && (
            <Field
              label="Maximum discount (₹, optional)"
              inputMode="numeric"
              value={v.maxDiscount}
              onChange={(e) => setV((x) => ({ ...x, maxDiscount: e.target.value }))}
            />
          )}
          <Field
            label="Minimum order (₹, optional)"
            inputMode="numeric"
            value={v.minOrder}
            onChange={(e) => setV((x) => ({ ...x, minOrder: e.target.value }))}
          />
        </div>
      </FormSection>
      <FormSection title="Rules">
        <div className="grid gap-4">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-muted">Valid till (optional)</span>
            <input
              type="date"
              value={v.expiresOn}
              onChange={(e) => setV((x) => ({ ...x, expiresOn: e.target.value }))}
              className="h-12 w-full rounded-xl border border-line bg-elevated px-3 text-white outline-none [color-scheme:dark] focus:border-coral"
            />
          </label>
          <div className="flex items-center justify-between rounded-xl border border-line p-4">
            <span>
              <span className="block font-semibold">Once per customer</span>
              <span className="text-xs text-muted">Good for welcome offers.</span>
            </span>
            <Switch
              checked={v.oncePerCustomer}
              onChange={(b) => setV((x) => ({ ...x, oncePerCustomer: b }))}
              label="Once per customer"
            />
          </div>
          <div className="flex items-center justify-between rounded-xl border border-line p-4">
            <span className="font-semibold">Active</span>
            <Switch checked={v.active} onChange={(b) => setV((x) => ({ ...x, active: b }))} label="Active" />
          </div>
        </div>
      </FormSection>
    </SidePanel>
  );
}
