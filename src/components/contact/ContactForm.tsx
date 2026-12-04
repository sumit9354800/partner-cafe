"use client";

import { useId, useRef, useState } from "react";
import type { FormEvent } from "react";
import { CheckCircle2, Info, Send } from "lucide-react";
import { whatsappLink } from "@/lib/constants";
import { validateContact, type ContactErrors, type ContactValues } from "@/lib/validation";
import { cn } from "@/lib/utils";

const EMPTY: ContactValues = { name: "", email: "", phone: "", message: "" };

const FIELDS: Array<{
  name: keyof ContactValues;
  label: string;
  type?: string;
  autoComplete?: string;
  inputMode?: "email" | "tel" | "text";
  textarea?: boolean;
  span?: boolean;
}> = [
  { name: "name", label: "Your name", autoComplete: "name" },
  { name: "email", label: "Email address", type: "email", autoComplete: "email", inputMode: "email" },
  { name: "phone", label: "Phone number", type: "tel", autoComplete: "tel", inputMode: "tel", span: true },
  { name: "message", label: "Your message", textarea: true, span: true },
];

/**
 * Contact form with client-side validation.
 * No backend is connected: on submit, the message is prepared for WhatsApp so it
 * actually reaches the cafe. Nothing is stored or emailed by this website.
 */
export function ContactForm() {
  const formId = useId();
  const [values, setValues] = useState<ContactValues>(EMPTY);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<"idle" | "ready">("idle");
  const [waUrl, setWaUrl] = useState("");
  const honeypot = useRef<HTMLInputElement>(null);
  const fieldRefs = useRef<Partial<Record<keyof ContactValues, HTMLInputElement | HTMLTextAreaElement | null>>>({});

  const update = (name: keyof ContactValues, value: string) => {
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: undefined }));
    if (status !== "idle") setStatus("idle");
  };

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Spam trap: real visitors never fill the hidden field.
    if (honeypot.current?.value) return;

    const result = validateContact(values);
    setErrors(result.errors);
    const firstError = FIELDS.find((f) => result.errors[f.name]);
    if (firstError) {
      fieldRefs.current[firstError.name]?.focus();
      return;
    }

    const { name, email, phone, message } = result.values;
    const url = whatsappLink(`Hi Partner's Cafe!\n\n${message}\n\n— ${name}\nEmail: ${email}\nPhone: ${phone}`);
    setWaUrl(url);
    setStatus("ready");
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <form onSubmit={onSubmit} noValidate aria-describedby={`${formId}-note`} className="space-y-6">
      <p
        id={`${formId}-note`}
        className="flex gap-3 rounded-2xl border border-gold/40 bg-gold/10 p-4 text-sm leading-relaxed text-charcoal/80"
      >
        <Info className="mt-0.5 size-4 shrink-0 text-gold-700" aria-hidden="true" />
        <span>
          <strong className="font-semibold">Frontend demo form:</strong> this website doesn&apos;t store or email
          messages. When you press send, your message opens in WhatsApp, ready to send to the cafe.
        </span>
      </p>

      {/* Honeypot field, hidden from people and assistive tech */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor={`${formId}-company`}>Company</label>
        <input ref={honeypot} id={`${formId}-company`} name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {FIELDS.map((f) => {
          const id = `${formId}-${f.name}`;
          const error = errors[f.name];
          const common = {
            id,
            name: f.name,
            value: values[f.name],
            required: true,
            "aria-invalid": error ? true : undefined,
            "aria-describedby": error ? `${id}-error` : undefined,
            className: cn(
              "peer w-full rounded-2xl border bg-white/70 px-5 pt-7 pb-3 text-charcoal outline-none transition-all duration-300 placeholder:text-transparent focus:bg-white focus:ring-4",
              error
                ? "border-rose focus:border-rose focus:ring-rose/15"
                : "border-charcoal/15 focus:border-gold focus:ring-gold/20",
            ),
            placeholder: f.label,
          };
          return (
            <div key={f.name} className={cn("relative", f.span && "sm:col-span-2")}>
              {f.textarea ? (
                <textarea
                  {...common}
                  ref={(el) => {
                    fieldRefs.current[f.name] = el;
                  }}
                  rows={5}
                  maxLength={1000}
                  onChange={(e) => update(f.name, e.target.value)}
                  className={cn(common.className, "resize-y")}
                />
              ) : (
                <input
                  {...common}
                  ref={(el) => {
                    fieldRefs.current[f.name] = el;
                  }}
                  type={f.type ?? "text"}
                  autoComplete={f.autoComplete}
                  inputMode={f.inputMode}
                  maxLength={f.name === "message" ? 1000 : 120}
                  onChange={(e) => update(f.name, e.target.value)}
                />
              )}
              <label
                htmlFor={id}
                className="pointer-events-none absolute top-2.5 left-5 text-xs font-semibold tracking-wide text-charcoal/55 transition-all"
              >
                {f.label}
                <span className="text-rose" aria-hidden="true">
                  {" "}
                  *
                </span>
              </label>
              {error && (
                <p id={`${id}-error`} className="mt-2 pl-2 text-sm text-rose" role="alert">
                  {error}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="submit"
          className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-charcoal px-8 py-4 font-semibold text-cream transition-all duration-500 ease-premium hover:bg-gold hover:text-charcoal active:scale-[0.98]"
        >
          Send via WhatsApp
          <Send className="size-4 transition-transform duration-500 group-hover:translate-x-1" aria-hidden="true" />
        </button>
        <p className="text-xs text-charcoal/50">All fields are required.</p>
      </div>

      <div aria-live="polite">
        {status === "ready" && (
          <p className="flex gap-3 rounded-2xl bg-veg/10 p-4 text-sm leading-relaxed text-charcoal/80">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-veg" aria-hidden="true" />
            <span>
              Your message is ready in WhatsApp — just tap send there to deliver it. If WhatsApp didn&apos;t open,{" "}
              <a href={waUrl} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
                open it here
              </a>
              .
            </span>
          </p>
        )}
      </div>
    </form>
  );
}
