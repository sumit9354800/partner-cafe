"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Banknote, Check, Loader2, MapPin, Navigation, Plus, ShoppingBag, Store } from "lucide-react";
import { PAYMENT_LABELS } from "@/config/store";
import { LOCATIONS } from "@/lib/constants";
import { computeTotals, rupees, shortfallForDelivery } from "@/lib/pricing";
import { validateEmail, validateName, validatePhone } from "@/lib/shop-validation";
import { cn } from "@/lib/utils";
import { useCart, usePrefs } from "@/hooks/useShop";
import { placeOrder } from "@/services/orders";
import type { User } from "@/types/shop";
import { AppPage } from "@/components/shop/AppPage";
import { RequireAuth } from "@/components/shop/RequireAuth";
import { EmptyState } from "@/components/shop/EmptyState";
import { FulfilmentSwitch } from "@/components/shop/FulfilmentSwitch";
import { AddressForm, formatAddress } from "@/components/shop/AddressForm";
import { BillDetails } from "@/components/shop/BillDetails";
import { CartLines } from "@/components/shop/CartLines";
import { Field } from "@/components/shop/Field";
import { DemoNotice } from "@/components/shop/DemoNotice";
import { useToast } from "@/components/shop/Toaster";

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={`step-${n}`} className="rounded-[1.75rem] border border-charcoal/10 bg-white p-5 sm:p-7">
      <h2 id={`step-${n}`} className="mb-5 flex items-center gap-3 font-display text-2xl">
        <span className="flex size-8 items-center justify-center rounded-full bg-charcoal font-sans text-sm font-bold text-gold">
          {n}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

export function CheckoutView() {
  return <RequireAuth>{(user) => <Checkout user={user} />}</RequireAuth>;
}

function Checkout({ user }: { user: User }) {
  const router = useRouter();
  const toast = useToast();
  const { lines, items, itemTotal, count, clear } = useCart();
  const { fulfilment, outletId } = usePrefs();
  const outlet = LOCATIONS.find((l) => l.id === outletId) ?? LOCATIONS[0];

  const [addressId, setAddressId] = useState<string | undefined>(user.addresses[0]?.id);
  const [addingAddress, setAddingAddress] = useState(user.addresses.length === 0);
  const [contact, setContact] = useState({ name: user.name, phone: user.phone, email: user.email });
  const [contactErrors, setContactErrors] = useState<Partial<Record<keyof typeof contact, string>>>({});
  const [instructions, setInstructions] = useState("");
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  const address = useMemo(
    () => user.addresses.find((a) => a.id === addressId) ?? user.addresses[0],
    [user.addresses, addressId],
  );
  const totals = computeTotals(itemTotal, fulfilment);
  const short = fulfilment === "delivery" ? shortfallForDelivery(itemTotal) : 0;
  const payment = fulfilment === "delivery" ? "cod" : "pay-at-outlet";

  if (items.length === 0 && !busy) {
    return (
      <AppPage title="Checkout">
        <EmptyState
          icon={<ShoppingBag className="size-7" aria-hidden="true" />}
          title="Nothing to check out"
          text="Your cart is empty. Add a few dishes first."
          action={
            <Link
              href="/menu"
              className="rounded-2xl bg-charcoal px-6 py-3.5 font-bold text-cream hover:bg-gold hover:text-charcoal"
            >
              Go to menu
            </Link>
          }
        />
      </AppPage>
    );
  }

  const submit = async () => {
    setError(undefined);
    const errs = {
      name: validateName(contact.name),
      phone: validatePhone(contact.phone),
      email: validateEmail(contact.email),
    };
    const clean = Object.fromEntries(Object.entries(errs).filter(([, v]) => v));
    setContactErrors(clean);
    if (Object.keys(clean).length) {
      setError("Please check your contact details.");
      return;
    }
    if (fulfilment === "delivery" && !address) {
      setError("Please add a delivery address.");
      setAddingAddress(true);
      return;
    }
    setBusy(true);
    const res = await placeOrder({
      userId: user.id,
      lines,
      fulfilment,
      outletId: outlet.id,
      address: fulfilment === "delivery" ? address : undefined,
      contact,
      instructions: instructions.trim() || undefined,
    });
    if (!res.ok) {
      setBusy(false);
      setError(res.error);
      toast(res.error, "error");
      return;
    }
    clear();
    router.push(`/orders/${res.data.id}?placed=1`);
  };

  const placeButton = (
    <button
      type="button"
      onClick={submit}
      disabled={busy || short > 0}
      className="flex h-14 w-full items-center justify-between rounded-2xl bg-veg px-6 font-bold text-white shadow-[0_18px_40px_-18px_rgba(46,139,87,0.9)] transition-colors hover:bg-veg/90 disabled:opacity-60"
    >
      <span className="tabular-nums">{rupees(totals.grandTotal)}</span>
      <span className="flex items-center gap-2">
        {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
        {busy ? "Placing order…" : "Place order"}
      </span>
    </button>
  );

  return (
    <AppPage title="Checkout" back={{ href: "/cart", label: "Back to cart" }}>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="min-w-0 space-y-5">
          <Step n={1} title="How do you want it?">
            <FulfilmentSwitch />
          </Step>

          {fulfilment === "delivery" ? (
            <Step n={2} title="Delivery address">
              {user.addresses.length > 0 && !addingAddress && (
                <div role="radiogroup" aria-label="Saved addresses" className="grid gap-3 sm:grid-cols-2">
                  {user.addresses.map((a) => {
                    const selected = address?.id === a.id;
                    return (
                      <button
                        key={a.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setAddressId(a.id)}
                        className={cn(
                          "relative flex gap-3 rounded-2xl border p-4 text-left transition-all",
                          selected
                            ? "border-gold bg-gold/10 ring-2 ring-gold/40"
                            : "border-charcoal/12 hover:border-charcoal/30",
                        )}
                      >
                        <MapPin className="mt-0.5 size-5 shrink-0 text-gold-700" aria-hidden="true" />
                        <span className="min-w-0">
                          <span className="block font-bold">{a.label}</span>
                          <span className="mt-0.5 block text-sm leading-relaxed text-charcoal/65">
                            {formatAddress(a)}
                          </span>
                          <span className="mt-1 block text-xs text-charcoal/50">
                            {a.name} · {a.phone}
                          </span>
                        </span>
                        {selected && (
                          <span className="absolute top-3 right-3 flex size-5 items-center justify-center rounded-full bg-gold text-charcoal">
                            <Check className="size-3.5" aria-hidden="true" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setAddingAddress(true)}
                    className="flex min-h-24 items-center justify-center gap-2 rounded-2xl border border-dashed border-charcoal/25 p-4 text-sm font-semibold text-charcoal/60 hover:border-charcoal hover:text-charcoal"
                  >
                    <Plus className="size-4" aria-hidden="true" /> Add new address
                  </button>
                </div>
              )}
              {addingAddress && (
                <AddressForm
                  user={user}
                  onSaved={(a) => {
                    setAddressId(a.id);
                    setAddingAddress(false);
                    toast("Address saved");
                  }}
                  onCancel={user.addresses.length ? () => setAddingAddress(false) : undefined}
                />
              )}
              <p className="mt-4 text-xs text-charcoal/50">Delivered from Partner&apos;s Cafe, {outlet.name}.</p>
            </Step>
          ) : (
            <Step n={2} title="Pickup point">
              <div className="flex flex-col gap-4 rounded-2xl bg-cream-200/60 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex gap-3">
                  <Store className="mt-0.5 size-5 shrink-0 text-gold-700" aria-hidden="true" />
                  <div>
                    <p className="font-bold">Partner&apos;s Cafe, {outlet.name}</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-charcoal/65">
                      {outlet.full.replace(/, India$/, "")}
                    </p>
                  </div>
                </div>
                <a
                  href={outlet.directions}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-charcoal/15 bg-white px-4 py-2 text-sm font-semibold hover:border-charcoal"
                >
                  <Navigation className="size-4" aria-hidden="true" /> Directions
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </div>
              <p className="mt-3 text-xs text-charcoal/50">Change the outlet in step 1.</p>
            </Step>
          )}

          <Step n={3} title="Contact details">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Name"
                value={contact.name}
                onChange={(e) => setContact((c) => ({ ...c, name: e.target.value }))}
                error={contactErrors.name}
                autoComplete="name"
              />
              <Field
                label="Mobile number"
                type="tel"
                inputMode="numeric"
                value={contact.phone}
                onChange={(e) => setContact((c) => ({ ...c, phone: e.target.value }))}
                error={contactErrors.phone}
                autoComplete="tel"
              />
              <Field
                className="sm:col-span-2"
                label="Email (for your order receipt)"
                type="email"
                value={contact.email}
                onChange={(e) => setContact((c) => ({ ...c, email: e.target.value }))}
                error={contactErrors.email}
                autoComplete="email"
              />
              <Field
                className="sm:col-span-2"
                textarea
                label="Cooking or delivery instructions (optional)"
                value={instructions}
                maxLength={300}
                onChange={(e) => setInstructions(e.target.value)}
                hint="e.g. less spicy, ring the bell, call on arrival"
              />
            </div>
          </Step>

          <Step n={4} title="Payment">
            <div className="flex items-center gap-4 rounded-2xl border-2 border-gold bg-gold/10 p-4">
              <span className="flex size-11 items-center justify-center rounded-full bg-charcoal text-gold">
                <Banknote className="size-5" aria-hidden="true" />
              </span>
              <div className="flex-1">
                <p className="font-bold">{PAYMENT_LABELS[payment]}</p>
                <p className="text-sm text-charcoal/60">
                  {payment === "cod"
                    ? "Pay in cash or UPI to the delivery person."
                    : "Pay at the counter when you collect your order."}
                </p>
              </div>
              <Check className="size-5 text-gold-700" aria-hidden="true" />
            </div>
            <p className="mt-3 text-xs text-charcoal/50">Online payment is not available right now.</p>
          </Step>
        </div>

        {/* Summary */}
        <div className="space-y-5 lg:sticky lg:top-28 lg:self-start">
          <section aria-labelledby="summary-title" className="rounded-[1.75rem] border border-charcoal/10 bg-white p-6">
            <h2 id="summary-title" className="font-display text-2xl">
              Order summary
            </h2>
            <p className="text-sm text-charcoal/55">
              {count} item{count > 1 ? "s" : ""} · {fulfilment === "delivery" ? "Delivery" : "Pickup"} · {outlet.name}
            </p>
            <div className="no-scrollbar mt-2 max-h-64 overflow-y-auto">
              <CartLines compact />
            </div>
            <div className="mt-2 border-t border-charcoal/10 pt-4">
              <BillDetails totals={totals} fulfilment={fulfilment} />
            </div>
            {error && (
              <p role="alert" className="mt-4 rounded-xl bg-rose/10 p-3 text-sm font-semibold text-rose">
                {error}
              </p>
            )}
            {short > 0 && (
              <p className="mt-4 rounded-xl bg-rose/10 p-3 text-sm font-semibold text-rose">
                Add {rupees(short)} more to order for delivery.
              </p>
            )}
            <div className="mt-5 hidden lg:block">{placeButton}</div>
            <p className="mt-3 text-center text-[0.7rem] text-charcoal/45">
              By placing this order you agree to pay {PAYMENT_LABELS[payment].toLowerCase()}.
            </p>
          </section>
          <DemoNotice />
        </div>
      </div>

      {/* Sticky place-order bar on phones */}
      <div className="fixed inset-x-0 bottom-16 z-30 border-t border-charcoal/10 bg-cream/95 p-3 backdrop-blur-md lg:hidden">
        {placeButton}
      </div>
      <div className="h-20 lg:hidden" aria-hidden="true" />
    </AppPage>
  );
}
