"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, MapPin, Pencil, Plus, ReceiptText, Trash2, UserRound, KeyRound, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { validateName, validatePhone } from "@/lib/shop-validation";
import { isActiveOrder } from "@/lib/order-status";
import { useAuth, useMyOrders } from "@/hooks/useShop";
import type { Address, User } from "@/types/shop";
import { AppPage } from "@/components/shop/AppPage";
import { RequireAuth } from "@/components/shop/RequireAuth";
import { AddressForm, formatAddress } from "@/components/shop/AddressForm";
import { Field } from "@/components/shop/Field";
import { OrderCard } from "@/components/shop/OrdersView";
import { DemoNotice } from "@/components/shop/DemoNotice";
import { useToast } from "@/components/shop/Toaster";

type Tab = "profile" | "addresses" | "security";

export function AccountView() {
  return <RequireAuth>{(user) => <Account user={user} />}</RequireAuth>;
}

function Account({ user }: { user: User }) {
  const router = useRouter();
  const { logout } = useAuth();
  const orders = useMyOrders();
  const [tab, setTab] = useState<Tab>("profile");
  const active = orders.filter((o) => isActiveOrder(o.status));
  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const tabs: Array<{ id: Tab; label: string; icon: typeof UserRound }> = [
    { id: "profile", label: "Profile", icon: UserRound },
    { id: "addresses", label: "Addresses", icon: MapPin },
    { id: "security", label: "Password", icon: KeyRound },
  ];

  return (
    <AppPage title="My account">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <aside className="space-y-5">
          <div className="relative overflow-hidden rounded-[1.75rem] bg-charcoal p-6 text-cream">
            <span className="flex size-16 items-center justify-center rounded-full bg-gold font-display text-2xl text-charcoal">
              {initials}
            </span>
            <p className="mt-4 font-display text-2xl">{user.name}</p>
            <p className="text-sm text-cream/60">{user.email}</p>
            <p className="text-sm text-cream/60">+91 {user.phone}</p>
            <div className="mt-5 grid grid-cols-2 gap-2 text-center">
              <Link href="/orders" className="rounded-2xl bg-white/8 p-3 hover:bg-white/12">
                <span className="block font-display text-2xl text-gold">{orders.length}</span>
                <span className="text-xs text-cream/60">Orders</span>
              </Link>
              <button
                type="button"
                onClick={() => setTab("addresses")}
                className="rounded-2xl bg-white/8 p-3 hover:bg-white/12"
              >
                <span className="block font-display text-2xl text-gold">{user.addresses.length}</span>
                <span className="text-xs text-cream/60">Addresses</span>
              </button>
            </div>
          </div>
          <nav aria-label="Account sections" className="rounded-[1.75rem] border border-charcoal/10 bg-white p-2">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                aria-current={tab === id ? "page" : undefined}
                className={cn(
                  "flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition-colors",
                  tab === id ? "bg-charcoal text-cream" : "text-charcoal/70 hover:bg-charcoal/5",
                )}
              >
                <Icon className="size-4" aria-hidden="true" /> {label}
              </button>
            ))}
            <Link
              href="/orders"
              className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-charcoal/70 hover:bg-charcoal/5"
            >
              <ReceiptText className="size-4" aria-hidden="true" /> Order history
            </Link>
            <button
              type="button"
              onClick={async () => {
                await logout();
                router.push("/");
              }}
              className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-rose hover:bg-rose/10"
            >
              <LogOut className="size-4" aria-hidden="true" /> Log out
            </button>
          </nav>
          <DemoNotice />
        </aside>

        <div className="min-w-0 space-y-6">
          {active.length > 0 && tab === "profile" && (
            <section aria-labelledby="active-orders">
              <h2
                id="active-orders"
                className="mb-3 text-xs font-semibold tracking-[0.25em] text-charcoal/50 uppercase"
              >
                Orders in progress
              </h2>
              <ul className="grid gap-4">
                {active.slice(0, 2).map((o) => (
                  <OrderCard key={o.id} order={o} highlight />
                ))}
              </ul>
            </section>
          )}
          {tab === "profile" && <ProfileForm user={user} />}
          {tab === "addresses" && <Addresses user={user} />}
          {tab === "security" && <PasswordForm user={user} />}
        </div>
      </div>
    </AppPage>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[1.75rem] border border-charcoal/10 bg-white p-6 sm:p-8">
      <h2 className="mb-6 font-display text-2xl">{title}</h2>
      {children}
    </section>
  );
}

function SubmitButton({ busy, children }: { busy: boolean; children: React.ReactNode }) {
  return (
    <button
      type="submit"
      disabled={busy}
      className="inline-flex h-12 items-center gap-2 rounded-2xl bg-charcoal px-6 font-bold text-cream transition-colors hover:bg-gold hover:text-charcoal disabled:opacity-60"
    >
      {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

function ProfileForm({ user }: { user: User }) {
  const { updateProfile } = useAuth();
  const toast = useToast();
  const [values, setValues] = useState({ name: user.name, phone: user.phone });
  const [errors, setErrors] = useState<Partial<Record<"name" | "phone", string>>>({});
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs = { name: validateName(values.name), phone: validatePhone(values.phone) };
    const clean = Object.fromEntries(Object.entries(errs).filter(([, v]) => v));
    setErrors(clean);
    if (Object.keys(clean).length) return;
    setBusy(true);
    const res = await updateProfile(user.id, values);
    setBusy(false);
    if (res.ok) toast("Profile updated");
    else setErrors(res.field ? { [res.field]: res.error } : {});
  };

  return (
    <Card title="Profile">
      <form onSubmit={submit} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Full name"
            value={values.name}
            onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))}
            error={errors.name}
            autoComplete="name"
          />
          <Field
            label="Mobile number"
            type="tel"
            inputMode="numeric"
            value={values.phone}
            onChange={(e) => setValues((v) => ({ ...v, phone: e.target.value }))}
            error={errors.phone}
            autoComplete="tel"
          />
          <Field
            className="sm:col-span-2"
            label="Email"
            value={user.email}
            readOnly
            disabled
            hint="Email can't be changed."
          />
        </div>
        <SubmitButton busy={busy}>Save changes</SubmitButton>
      </form>
    </Card>
  );
}

function Addresses({ user }: { user: User }) {
  const { deleteAddress } = useAuth();
  const toast = useToast();
  const [editing, setEditing] = useState<Address | "new" | null>(user.addresses.length ? null : "new");

  return (
    <Card title="Saved addresses">
      {editing ? (
        <AddressForm
          user={user}
          initial={editing === "new" ? undefined : editing}
          onSaved={() => {
            setEditing(null);
            toast("Address saved");
          }}
          onCancel={() => setEditing(null)}
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {user.addresses.map((a) => (
            <div key={a.id} className="flex flex-col rounded-2xl border border-charcoal/12 p-5">
              <p className="flex items-center gap-2 font-bold">
                <MapPin className="size-4 text-gold-700" aria-hidden="true" /> {a.label}
              </p>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-charcoal/65">{formatAddress(a)}</p>
              <p className="mt-1 text-xs text-charcoal/50">
                {a.name} · {a.phone}
              </p>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(a)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-charcoal/15 px-3.5 py-1.5 text-xs font-semibold hover:border-charcoal"
                >
                  <Pencil className="size-3.5" aria-hidden="true" /> Edit
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteAddress(user.id, a.id);
                    toast("Address removed");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-rose hover:bg-rose/10"
                >
                  <Trash2 className="size-3.5" aria-hidden="true" /> Delete
                </button>
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() => setEditing("new")}
            className="flex min-h-36 items-center justify-center gap-2 rounded-2xl border border-dashed border-charcoal/25 text-sm font-semibold text-charcoal/60 hover:border-charcoal hover:text-charcoal"
          >
            <Plus className="size-4" aria-hidden="true" /> Add new address
          </button>
        </div>
      )}
    </Card>
  );
}

function PasswordForm({ user }: { user: User }) {
  const { changePassword } = useAuth();
  const toast = useToast();
  const [values, setValues] = useState({ current: "", next: "" });
  const [errors, setErrors] = useState<Partial<Record<"current" | "next", string>>>({});
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const res = await changePassword(user.id, values);
    setBusy(false);
    if (res.ok) {
      toast("Password changed");
      setValues({ current: "", next: "" });
      setErrors({});
    } else setErrors(res.field ? { [res.field]: res.error } : { current: res.error });
  };

  return (
    <Card title="Change password">
      <form onSubmit={submit} noValidate className="max-w-md space-y-4">
        <Field
          label="Current password"
          type="password"
          value={values.current}
          onChange={(e) => setValues((v) => ({ ...v, current: e.target.value }))}
          error={errors.current}
          autoComplete="current-password"
        />
        <Field
          label="New password"
          type="password"
          value={values.next}
          onChange={(e) => setValues((v) => ({ ...v, next: e.target.value }))}
          error={errors.next}
          autoComplete="new-password"
          hint="At least 8 characters, with letters and a number."
        />
        <SubmitButton busy={busy}>Update password</SubmitButton>
      </form>
    </Card>
  );
}
