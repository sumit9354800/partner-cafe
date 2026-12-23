"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Loader2, Mail, MailCheck } from "lucide-react";
import { IMAGES } from "@/data/images";
import { useAuth, useFeatures } from "@/hooks/useShop";
import { validateEmail, validateName, validatePassword, validatePhone } from "@/lib/shop-validation";
import { Field } from "@/components/shop/Field";
import { useToast } from "@/components/shop/Toaster";

type Mode = "login" | "register";

/** Messages for /login?error=… after a Google sign-in that didn't finish. */
const GOOGLE_ERRORS: Record<string, string> = {
  google_cancelled: "Google sign-in was cancelled. You can try again or use your email.",
  google_expired: "That Google sign-in took too long. Please try again.",
  google_failed: "Google sign-in didn't work this time. Please try again or use your email.",
  google_off: "Google sign-in isn't switched on yet. Please use your email for now.",
};
type Values = { name: string; email: string; phone: string; password: string; website: string };

/** Only allow same-site relative redirects after login. */
function safeNext(next: string | null) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/menu";
}

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const { ready, user, login, register, verifyEmail, resendCode, googleLoginUrl } = useAuth();
  const features = useFeatures();
  const toast = useToast();
  const googleError = GOOGLE_ERRORS[params.get("error") ?? ""];
  const [googleBusy, setGoogleBusy] = useState(false);
  const [values, setValues] = useState<Values>({ name: "", email: "", phone: "", password: "", website: "" });
  /** Set once a code has been emailed: the form switches to "enter the code". */
  const [verifying, setVerifying] = useState<string | null>(null);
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
    if (isRegister) {
      const res = await register(values);
      setBusy(false);
      if (!res.ok) return setErrors(res.field ? { [res.field]: res.error } : { form: res.error });
      setVerifying(res.data.email);
      return;
    }
    const res = await login(values);
    if (!res.ok) {
      setBusy(false);
      // Right password but the email isn't confirmed yet: a code was just sent
      if (res.field === "verification") return setVerifying(values.email.trim().toLowerCase());
      setErrors(res.field ? { [res.field]: res.error } : { form: res.error });
      return;
    }
    toast(`Welcome back, ${res.data.name.split(" ")[0]}!`);
    router.replace(next);
  };

  if (verifying) {
    return (
      <Shell isRegister={isRegister}>
        <CodeStep
          email={verifying}
          onVerify={async (code) => {
            const res = await verifyEmail(verifying, code);
            if (res.ok) {
              toast(`Welcome, ${res.data.name.split(" ")[0]}! Your email is confirmed.`);
              router.replace(next);
            }
            return res;
          }}
          onResend={() => resendCode(verifying)}
          onBack={() => setVerifying(null)}
        />
      </Shell>
    );
  }

  // Email sign-up needs a working mailbox to send codes; without it, sign-up is Google only
  const emailSignupOff = isRegister && !features.email;

  const otherHref = `${isRegister ? "/login" : "/register"}${next !== "/menu" ? `?next=${encodeURIComponent(next)}` : ""}`;

  return (
    <Shell isRegister={isRegister}>
      <h1 className="display text-4xl sm:text-5xl">{isRegister ? "Create account" : "Welcome back"}</h1>
      <p className="mt-2 text-muted">
        {isRegister ? "Order faster, save addresses and track your orders." : "Log in to order and track your food."}
      </p>

      {googleError && (
        <p role="alert" className="mt-6 rounded-2xl bg-coral/10 px-4 py-3 text-sm font-semibold text-coral">
          {googleError}
        </p>
      )}

      {features.google && (
        <>
          {/* A plain link: Google sign-in needs a full page load, not client-side navigation */}
          <a
            href={googleLoginUrl(next)}
            onClick={() => setGoogleBusy(true)}
            aria-busy={googleBusy}
            className="mt-8 flex h-13 w-full items-center justify-center gap-3 rounded-2xl border border-line bg-cream py-4 font-bold text-night transition-colors hover:bg-white"
          >
            {googleBusy ? (
              <Loader2 className="size-5 animate-spin" aria-hidden="true" />
            ) : (
              <span
                aria-hidden="true"
                className="flex size-6 items-center justify-center rounded-full bg-night font-display text-sm text-cream"
              >
                G
              </span>
            )}
            Continue with Google
          </a>
          <p className="mt-2 text-center text-xs text-muted">
            Fastest and safest. No password needed, and order updates go to your Google email.
          </p>
          {!emailSignupOff && (
            <div className="mt-6 flex items-center gap-3 text-xs font-semibold tracking-[0.2em] text-muted uppercase">
              <span className="h-px flex-1 bg-line" />
              <Mail className="size-3.5" aria-hidden="true" /> or with email
              <span className="h-px flex-1 bg-line" />
            </div>
          )}
        </>
      )}

      {emailSignupOff ? (
        !features.google && (
          <p role="alert" className="mt-8 rounded-2xl bg-coral/10 px-4 py-3 text-sm font-semibold text-coral">
            Sign-up is closed for a moment. Please try again later.
          </p>
        )
      ) : (
        <form onSubmit={submit} noValidate className={features.google ? "mt-6 space-y-4" : "mt-8 space-y-4"}>
          {/* Hidden from people; bots that fill every field get ignored */}
          {isRegister && (
            <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
              <label>
                Website
                <input tabIndex={-1} autoComplete="off" value={values.website} onChange={set("website")} />
              </label>
            </div>
          )}
          {errors.form && (
            <p role="alert" className="rounded-2xl bg-coral/10 px-4 py-3 text-sm font-semibold text-coral">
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
          {isRegister && (
            <p className="text-xs leading-relaxed text-muted">
              We&apos;ll email you a 6-digit code to confirm this email is really yours.
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-coral py-4 font-bold text-white transition-colors hover:bg-coral-600 disabled:opacity-60"
          >
            {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
            {isRegister ? "Create account" : "Log in"}
          </button>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-muted">
        {isRegister ? "Already have an account?" : "New to Partner's Cafe?"}{" "}
        <Link href={otherHref} className="font-bold text-white underline-offset-4 hover:underline">
          {isRegister ? "Log in" : "Create an account"}
        </Link>
      </p>
    </Shell>
  );
}

/** Two-column page: photo on large screens, the form on the right. */
function Shell({ isRegister, children }: { isRegister: boolean; children: React.ReactNode }) {
  return (
    <div className="grid min-h-[100svh] bg-night lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-elevated lg:block">
        <Image
          src={isRegister ? IMAGES.interiorEvening.src : IMAGES.friesAndCoffee.src}
          alt=""
          fill
          priority
          sizes="50vw"
          placeholder="blur"
          className="object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-night/60" />
        <div className="absolute inset-x-12 bottom-14 text-white">
          <p className="eyebrow text-coral">Partner&apos;s Cafe</p>
          <p className="display mt-4 text-5xl leading-tight">
            Good food is better <em className="text-cream">together.</em>
          </p>
        </div>
      </div>
      <div className="flex items-center justify-center px-5 pt-28 pb-16 sm:px-10">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}

/** "Enter the 6-digit code we emailed you" step. */
function CodeStep({
  email,
  onVerify,
  onResend,
  onBack,
}: {
  email: string;
  onVerify: (code: string) => Promise<{ ok: boolean; error?: string }>;
  onResend: () => Promise<unknown>;
  onBack: () => void;
}) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(60);
  const toast = useToast();

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!/^\d{6}$/.test(code)) return setError("Enter the 6-digit code from the email.");
    setBusy(true);
    const res = await onVerify(code);
    if (!res.ok) {
      setBusy(false);
      setError(res.error);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={onBack}
        className="-ml-1 inline-flex min-h-10 items-center gap-1 px-1 text-sm font-semibold text-muted hover:text-white"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> Use a different email
      </button>
      <span className="mt-4 flex size-14 items-center justify-center rounded-2xl bg-coral/15 text-coral">
        <MailCheck className="size-7" aria-hidden="true" />
      </span>
      <h1 className="display mt-5 text-4xl">Check your email</h1>
      <p className="mt-2 text-muted">
        We sent a 6-digit code to <b className="break-all text-white">{email}</b>. Enter it below to confirm it&apos;s
        really your email. Can&apos;t find it? Check Spam or Promotions.
      </p>
      <form onSubmit={submit} noValidate className="mt-8 space-y-4">
        <Field
          label="6-digit code"
          value={code}
          onChange={(e) => {
            const v = e.target.value.replace(/\D/g, "").slice(0, 6);
            setCode(v);
            setError(undefined);
          }}
          error={error}
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus
          className="[&_input]:text-center [&_input]:font-display [&_input]:text-2xl [&_input]:tracking-[0.5em]"
        />
        <button
          type="submit"
          disabled={busy}
          className="flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-coral py-4 font-bold text-white transition-colors hover:bg-coral-600 disabled:opacity-60"
        >
          {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          Confirm email
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        Didn&apos;t get it?{" "}
        <button
          type="button"
          disabled={wait > 0}
          onClick={async () => {
            setWait(60);
            await onResend();
            toast("A new code is on its way");
          }}
          className="font-bold text-white underline-offset-4 hover:underline disabled:font-semibold disabled:text-muted disabled:no-underline"
        >
          {wait > 0 ? `Send a new code in ${wait}s` : "Send a new code"}
        </button>
      </p>
    </div>
  );
}
