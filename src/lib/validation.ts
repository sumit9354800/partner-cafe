export type ContactValues = {
  name: string;
  email: string;
  phone: string;
  message: string;
};

export type ContactErrors = Partial<Record<keyof ContactValues, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** Indian mobile number: optional +91 / 0 prefix, then 10 digits starting 6–9. */
const PHONE_RE = /^(?:\+?91[\s-]?|0)?[6-9]\d{4}[\s-]?\d{5}$/;

/** Trims and strips control characters from user input. */
export function sanitize(value: string) {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
}

export function validateContact(raw: ContactValues): { values: ContactValues; errors: ContactErrors } {
  const values: ContactValues = {
    name: sanitize(raw.name),
    email: sanitize(raw.email).toLowerCase(),
    phone: sanitize(raw.phone),
    message: sanitize(raw.message),
  };
  const errors: ContactErrors = {};

  if (values.name.length < 2) errors.name = "Please enter your name.";
  else if (values.name.length > 80) errors.name = "Name should be under 80 characters.";

  if (!values.email) errors.email = "Please enter your email address.";
  else if (!EMAIL_RE.test(values.email) || values.email.length > 120)
    errors.email = "Please enter a valid email address.";

  if (!values.phone) errors.phone = "Please enter your phone number.";
  else if (!PHONE_RE.test(values.phone)) errors.phone = "Please enter a valid 10-digit Indian mobile number.";

  if (values.message.length < 10) errors.message = "Please write a message of at least 10 characters.";
  else if (values.message.length > 1000) errors.message = "Message should be under 1000 characters.";

  return { values, errors };
}
