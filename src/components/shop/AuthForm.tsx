"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { IMAGES } from "@/data/images";
import { useAuth } from "@/hooks/useShop";
import { validateEmail, validateName, validatePassword, validatePhone } from "@/lib/shop-validation";
import { Field } from "@/components/shop/Field";
import { DemoNotice } from "@/components/shop/DemoNotice";
import { useToast } from "@/components/shop/Toaster";

type Mode = "login" | "register";
type Values = { name: string; email: string; phone: string; password: string };

/** Only allow same-site relative redirects after login. */
function safeNext(next: string | null) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/menu";
}

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const { ready, user, login, register } = useAuth();
  const toast = useToast();
  const [values, setValues] = useState<Values>({ name: "", email: "", phone: "", password: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof Values | "form", string>>>({});
  const [busy, setBusy] = useState(false);
  const isRegister = mode === "register";

  // Already logged in → go on.
  useEffect(() => {
    if (ready && user && !busy) router.replace(next);
  }, [ready, user, busy, next, router]);

  const set = (k: keyof Values) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: undefined, form: undefined }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs: typeof errors = {};
    if (isRegister) {
      errs.name = validateName(values.name);
      errs.phone = validatePhone(values.phone);
      errs.password = validatePassword(values.password);
    } else if (!values.password) errs.password = "Please enter your password.";
    errs.email = validateEmail(values.email);
    const clean = Object.fromEntries(Object.entries(errs).filter(([, v]) => v));
    setErrors(clean);
    if (Object.keys(clean).length) return;

    setBusy(true);
    const res = isRegister ? await register(values) : await login(values);
    if (!res.ok) {
      setBusy(false);
      setErrors(res.field ? { [res.field]: res.error } : { form: res.error });
      return;
    }
    toast(isRegister ? `Welcome, ${res.data.name.split(" ")[0]}!` : `Welcome back, ${res.data.name.split(" ")[0]}!`);
    router.replace(next);
  };

  const otherHref = `${isRegister ? "/login" : "/register"}${next !== "/menu" ? `?next=${encodeURIComponent(next)}` : ""}`;

  return (
    <div className="grid min-h-[100svh] bg-cream lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-charcoal lg:block">
        <Image
          src={isRegister ? IMAGES.interiorEvening.src : IMAGES.friesAndCoffee.src}
          alt=""
          fill
          priority
          sizes="50vw"
          placeholder="blur"
          className="object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/40 to-transparent" />
        <div className="absolute inset-x-12 bottom-14 text-cream">
          <p className="eyebrow text-gold">Partner&apos;s Cafe</p>
          <p className="display mt-4 text-5xl leading-tight">
            Good food is better <em className="text-gold">together.</em>
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center px-5 pt-28 pb-16 sm:px-10">
        <div className="w-full max-w-md">
          <h1 className="display text-4xl sm:text-5xl">{isRegister ? "Create account" : "Welcome back"}</h1>
          <p className="mt-2 text-charcoal/60">
            {isRegister
              ? "Order faster, save addresses and track your orders."
              : "Log in to order and track your food."}
          </p>

          <form onSubmit={submit} noValidate className="mt-8 space-y-4">
            {errors.form && (
              <p role="alert" className="rounded-2xl bg-rose/10 px-4 py-3 text-sm font-semibold text-rose">
                {errors.form}
              </p>
            )}
            {isRegister && (
              <Field
                label="Full name"
                value={values.name}
                onChange={set("name")}
                error={errors.name}
                autoComplete="name"
              />
            )}
            <Field
              label="Email"
              type="email"
              inputMode="email"
              value={values.email}
              onChange={set("email")}
              error={errors.email}
              autoComplete="email"
            />
            {isRegister && (
              <Field
                label="Mobile number"
                type="tel"
                inputMode="numeric"
                value={values.phone}
                onChange={set("phone")}
                error={errors.phone}
                autoComplete="tel"
                hint="We'll use this to reach you about your orders."
              />
            )}
            <Field
              label="Password"
              type="password"
              value={values.password}
              onChange={set("password")}
              error={errors.password}
              autoComplete={isRegister ? "new-password" : "current-password"}
              hint={isRegister ? "At least 8 characters, with letters and a number." : undefined}
            />
            <button
              type="submit"
              disabled={busy}
              className="flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-charcoal py-4 font-bold text-cream transition-colors hover:bg-gold hover:text-charcoal disabled:opacity-60"
            >
              {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
              {isRegister ? "Create account" : "Log in"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-charcoal/60">
            {isRegister ? "Already have an account?" : "New to Partner's Cafe?"}{" "}
            <Link href={otherHref} className="font-bold text-charcoal underline-offset-4 hover:underline">
              {isRegister ? "Log in" : "Create an account"}
            </Link>
          </p>
          <DemoNotice className="mt-8" />
        </div>
      </div>
    </div>
  );
}
