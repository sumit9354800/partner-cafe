import { sanitize } from "@/lib/validation";
import type { Address } from "@/types/shop";

export type FieldErrors<T extends string> = Partial<Record<T, string>>;

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[6-9]\d{9}$/;
const PINCODE_RE = /^[1-9]\d{5}$/;

/** Normalises an Indian mobile number to 10 digits (strips +91, 0, spaces, dashes). */
export function normalisePhone(raw: string) {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

export function validateName(name: string) {
  const v = sanitize(name);
  if (v.length < 2) return "Please enter your name.";
  if (v.length > 60) return "Name should be under 60 characters.";
  return undefined;
}

export function validateEmail(email: string) {
  const v = sanitize(email);
  if (!v) return "Please enter your email.";
  if (!EMAIL_RE.test(v) || v.length > 120) return "Please enter a valid email address.";
  return undefined;
}

export function validatePhone(phone: string) {
  const v = normalisePhone(phone);
  if (!v) return "Please enter your mobile number.";
  if (!PHONE_RE.test(v)) return "Enter a valid 10-digit mobile number.";
  return undefined;
}

export function validatePassword(password: string) {
  if (password.length < 8) return "Use at least 8 characters.";
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return "Use letters and at least one number.";
  if (password.length > 128) return "Password is too long.";
  return undefined;
}

export type AddressField = "name" | "phone" | "line1" | "line2" | "city" | "pincode";

export function validateAddress(a: Omit<Address, "id">): FieldErrors<AddressField> {
  const errors: FieldErrors<AddressField> = {};
  const name = validateName(a.name);
  if (name) errors.name = name;
  const phone = validatePhone(a.phone);
  if (phone) errors.phone = phone;
  if (sanitize(a.line1).length < 3) errors.line1 = "Enter house / flat / floor.";
  if (sanitize(a.line2).length < 3) errors.line2 = "Enter street, area or locality.";
  if (sanitize(a.city).length < 2) errors.city = "Enter your city.";
  if (!PINCODE_RE.test(a.pincode.trim())) errors.pincode = "Enter a valid 6-digit pincode.";
  return errors;
}
