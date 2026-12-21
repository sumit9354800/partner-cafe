import "server-only";

/**
 * Server settings read from environment variables (.env.local on your computer,
 * or the hosting panel in production). See .env.example for every variable.
 */

const read = (key: string) => {
  const v = process.env[key]?.trim();
  return v ? v : undefined;
};

export const env = {
  databaseUrl: read("DATABASE_URL"),
  /** Public address of the site, e.g. https://partnerscafe.in (no trailing slash). */
  appUrl: read("APP_URL")?.replace(/\/+$/, ""),
  isProduction: process.env.NODE_ENV === "production",
  /** Cookies are marked Secure (HTTPS only) unless APP_URL is a plain http:// address. */
  get secureCookies() {
    return env.appUrl ? env.appUrl.startsWith("https://") : env.isProduction;
  },

  google: {
    clientId: read("GOOGLE_CLIENT_ID"),
    clientSecret: read("GOOGLE_CLIENT_SECRET"),
  },

  smtp: {
    host: read("SMTP_HOST"),
    port: Number(read("SMTP_PORT") ?? 465),
    user: read("SMTP_USER"),
    pass: read("SMTP_PASS"),
    /** e.g. "Partner's Cafe <orders@partnerscafe.in>" */
    from: read("MAIL_FROM") ?? read("SMTP_USER"),
  },
  /** Where "new order" emails for the cafe go. Comma-separated for several. */
  adminNotifyEmails: (read("ADMIN_NOTIFY_EMAIL") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),

  /** Secret asked for once, when creating the first admin (owner) account. */
  adminSetupKey: read("ADMIN_SETUP_KEY"),
};

export const features = {
  google: Boolean(env.google.clientId && env.google.clientSecret),
  email: Boolean(env.smtp.host && env.smtp.user && env.smtp.pass),
};
