"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { validateAddress, type AddressField, type FieldErrors } from "@/lib/shop-validation";
import { useAuth } from "@/hooks/useShop";
import type { Address, User } from "@/types/shop";
import { Field } from "@/components/shop/Field";

const LABELS: Address["label"][] = ["Home", "Work", "Other"];

/** Add / edit a delivery address on the customer's account. */
export function AddressForm({
  user,
  initial,
  onSaved,
  onCancel,
}: {
  user: User;
  initial?: Address;
  onSaved: (a: Address) => void;
  onCancel?: () => void;
}) {
  const { saveAddress } = useAuth();
  const [values, setValues] = useState<Omit<Address, "id">>(
    initial ?? {
      label: "Home",
      name: user.name,
      phone: user.phone,
      line1: "",
      line2: "",
      landmark: "",
      city: "New Delhi",
      pincode: "",
    },
  );
  const [errors, setErrors] = useState<FieldErrors<AddressField>>({});
  const [busy, setBusy] = useState(false);

  const set = (k: keyof Omit<Address, "id">) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (k in errors) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs = validateAddress(values);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    const res = await saveAddress(user.id, { ...values, id: initial?.id });
    setBusy(false);
    if (res.ok) onSaved(res.data);
    else if (res.field) setErrors({ [res.field]: res.error } as FieldErrors<AddressField>);
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div role="radiogroup" aria-label="Save address as" className="flex gap-2">
        {LABELS.map((l) => (
          <button
            key={l}
            type="button"
            role="radio"
            aria-checked={values.label === l}
            onClick={() => setValues((v) => ({ ...v, label: l }))}
            className={cn(
              "rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
              values.label === l ? "border-charcoal bg-charcoal text-cream" : "border-charcoal/15 bg-white",
            )}
          >
            {l}
          </button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Receiver's name"
          value={values.name}
          onChange={set("name")}
          error={errors.name}
          autoComplete="name"
        />
        <Field
          label="Mobile number"
          type="tel"
          inputMode="numeric"
          value={values.phone}
          onChange={set("phone")}
          error={errors.phone}
          autoComplete="tel"
        />
        <Field
          className="sm:col-span-2"
          label="House / flat / floor"
          value={values.line1}
          onChange={set("line1")}
          error={errors.line1}
          autoComplete="address-line1"
        />
        <Field
          className="sm:col-span-2"
          label="Street, area or locality"
          value={values.line2}
          onChange={set("line2")}
          error={errors.line2}
          autoComplete="address-line2"
        />
        <Field
          className="sm:col-span-2"
          label="Landmark (optional)"
          value={values.landmark ?? ""}
          onChange={set("landmark")}
        />
        <Field
          label="City"
          value={values.city}
          onChange={set("city")}
          error={errors.city}
          autoComplete="address-level2"
        />
        <Field
          label="Pincode"
          inputMode="numeric"
          maxLength={6}
          value={values.pincode}
          onChange={set("pincode")}
          error={errors.pincode}
          autoComplete="postal-code"
        />
      </div>
      <div className="flex gap-3 pt-1">
        <button
          type="submit"
          disabled={busy}
          className="inline-flex h-12 items-center gap-2 rounded-2xl bg-charcoal px-6 font-bold text-cream transition-colors hover:bg-gold hover:text-charcoal disabled:opacity-60"
        >
          {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          Save address
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="h-12 rounded-2xl px-5 font-semibold text-charcoal/60 hover:text-charcoal"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export function formatAddress(a: Address) {
  return [a.line1, a.line2, a.landmark, `${a.city} ${a.pincode}`].filter(Boolean).join(", ");
}
