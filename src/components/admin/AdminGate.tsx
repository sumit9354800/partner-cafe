"use client";

import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import Image from "next/image";
import { Loader2, ShieldCheck } from "lucide-react";
import { MASCOT } from "@/data/images";
import { useAdmin } from "@/hooks/useAdmin";
import { adminLogin, setupOwner } from "@/services/admin";
import { Field } from "@/components/shop/Field";

/** Shows the owner-setup or login screen until an admin is signed in. */
export function AdminGate({ children }: { children: ReactNode }) {
  const { ready, admin, hasOwner, setupKeyConfigured, error } = useAdmin();
  if (!ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center" role="status">
        <Loader2 className="size-7 animate-spin text-coral" aria-hidden="true" />
        <span className="sr-only">Loading…</span>
      </div>
    );
  }
  if (!admin)
    return (
      <AuthScreen mode={hasOwner ? "login" : "setup"} setupKeyConfigured={setupKeyConfigured} serverError={error} />
    );
  return <>{children}</>;
}

function AuthScreen({
  mode,
  setupKeyConfigured,
  serverError,
}: {
  mode: "login" | "setup";
  setupKeyConfigured: boolean;
  serverError?: string;
}) {
  const [values, setValues] = useState({ name: "", email: "", password: "", setupKey: "" });
  const [errors, setErrors] = useState<Partial<Record<"name" | "email" | "password" | "setupKey" | "form", string>>>(
    {},
  );
  const [busy, setBusy] = useState(false);
  const setup = mode === "setup";

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const res = setup ? await setupOwner(values) : await adminLogin(values);
    setBusy(false);
    if (!res.ok) setErrors(res.field ? { [res.field]: res.error } : { form: res.error });
  };

  const set = (k: keyof typeof values) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    setErrors({});
  };

  return (
    <div className="flex min-h-dvh items-center justify-center bg-night px-5 py-16">
      <div className="w-full max-w-md rounded-3xl border border-line bg-surface p-8">
        <div className="flex items-center gap-4">
          <Image src={MASCOT} alt="" sizes="64px" className="h-14 w-auto" />
          <div>
            <p className="impact text-3xl">Partner&apos;s Cafe</p>
            <p className="text-sm text-muted">Admin dashboard</p>
          </div>
        </div>
        <h1 className="mt-8 text-2xl font-extrabold">{setup ? "Create the owner account" : "Admin login"}</h1>
        <p className="mt-1 text-sm text-muted">
          {setup
            ? "This is the first visit to the admin panel. Create the account you'll use to manage orders. You'll need the setup key from the server settings (ADMIN_SETUP_KEY)."
            : "Sign in to manage orders, the menu and settings."}
        </p>
        <form onSubmit={submit} noValidate className="mt-6 space-y-4">
          {(errors.form || serverError) && (
            <p role="alert" className="rounded-xl bg-coral/10 px-4 py-3 text-sm font-semibold text-coral-300">
              {errors.form ?? serverError}
            </p>
          )}
          {setup && !setupKeyConfigured && (
            <p role="alert" className="rounded-xl bg-coral/10 px-4 py-3 text-sm font-semibold text-coral-300">
              Add ADMIN_SETUP_KEY to the server&apos;s environment variables, restart the site, then reload this page.
            </p>
          )}
          {setup && (
            <Field
              label="Your name"
              value={values.name}
              onChange={set("name")}
              error={errors.name}
              autoComplete="name"
            />
          )}
          <Field
            label="Email"
            type="email"
            value={values.email}
            onChange={set("email")}
            error={errors.email}
            autoComplete="username"
          />
          <Field
            label="Password"
            type="password"
            value={values.password}
            onChange={set("password")}
            error={errors.password}
            autoComplete={setup ? "new-password" : "current-password"}
            hint={setup ? "At least 8 characters, with letters and a number." : undefined}
          />
          {setup && (
            <Field
              label="Setup key"
              type="password"
              value={values.setupKey}
              onChange={set("setupKey")}
              error={errors.setupKey}
              autoComplete="off"
              hint="The ADMIN_SETUP_KEY value from your .env / hosting settings."
            />
          )}
          <button
            type="submit"
            disabled={busy}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-coral font-display font-bold text-white hover:bg-coral-600 disabled:opacity-60"
          >
            {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
            {setup ? "Create account" : "Log in"}
          </button>
        </form>
        <p className="mt-6 flex gap-2 text-xs leading-relaxed text-muted">
          <ShieldCheck className="size-4 shrink-0 text-coral" aria-hidden="true" />
          Admin sessions last 7 days on this device. Too many wrong passwords lock logins for 15 minutes.
        </p>
      </div>
    </div>
  );
}
