"use client";

import { useId, useState } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

type FieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "className"> & {
  label: string;
  error?: string;
  hint?: ReactNode;
  className?: string;
  textarea?: boolean;
};

/** Floating-label text field with error and hint text. */
export function Field({ label, error, hint, className, type = "text", textarea, ...rest }: FieldProps) {
  const id = useId();
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  const describedBy = [error && `${id}-err`, hint && `${id}-hint`].filter(Boolean).join(" ") || undefined;
  const inputClass = cn(
    "peer w-full rounded-2xl border bg-white px-4 pt-6 pb-2.5 text-[0.95rem] text-charcoal outline-none transition-all placeholder:text-transparent focus:ring-4",
    error
      ? "border-rose focus:border-rose focus:ring-rose/15"
      : "border-charcoal/15 focus:border-gold focus:ring-gold/20",
    isPassword && "pr-12",
  );
  return (
    <div className={cn("relative", className)}>
      {textarea ? (
        <textarea
          id={id}
          placeholder={label}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          rows={3}
          className={cn(inputClass, "resize-none")}
          {...(rest as unknown as InputHTMLAttributes<HTMLTextAreaElement>)}
        />
      ) : (
        <input
          id={id}
          type={isPassword && show ? "text" : type}
          placeholder={label}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={inputClass}
          {...rest}
        />
      )}
      <label
        htmlFor={id}
        className="pointer-events-none absolute top-2 left-4 text-[0.7rem] font-semibold tracking-wide text-charcoal/55"
      >
        {label}
      </label>
      {isPassword && (
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute top-3 right-3 flex size-9 items-center justify-center rounded-full text-charcoal/50 hover:bg-charcoal/5 hover:text-charcoal"
        >
          {show ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
        </button>
      )}
      {error && (
        <p id={`${id}-err`} className="mt-1.5 pl-1 text-sm text-rose">
          {error}
        </p>
      )}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 pl-1 text-xs text-charcoal/50">
          {hint}
        </p>
      )}
    </div>
  );
}
