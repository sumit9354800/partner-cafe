import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import type { PoolConnection } from "mysql2/promise";
import { run, select } from "@/server/db";
import { env, features } from "@/server/env";
import { LOCATIONS, CONTACT } from "@/lib/constants";
import { PAYMENT_LABELS } from "@/config/store";
import { rupees } from "@/lib/pricing";
import { STATUS_LABEL } from "@/lib/order-status";
import type { Order, OrderStatus } from "@/types/shop";

/**
 * Order emails over plain SMTP — free with a Hostinger email account or a
 * Gmail "app password". Emails are first saved in the email_outbox table and
 * then sent, so a slow or failing mail server never blocks an order; failed
 * ones are retried a few times.
 */

const g = globalThis as unknown as { __pcMailer?: Transporter; __pcFlushing?: Promise<void>; __pcFlushAgain?: boolean };

function mailer(): Transporter | null {
  if (!features.email) return null;
  if (!g.__pcMailer) {
    g.__pcMailer = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.port === 465,
      auth: { user: env.smtp.user, pass: env.smtp.pass },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    });
  }
  return g.__pcMailer;
}

type Email = { to: string[]; subject: string; html: string; text: string };

export async function queueEmail(email: Email, conn?: PoolConnection) {
  if (!features.email || email.to.length === 0) return;
  const now = new Date();
  await run(
    "INSERT INTO email_outbox (to_address, subject, html, text_body, created_at, next_try_at) VALUES (?, ?, ?, ?, ?, ?)",
    [email.to.join(", ").slice(0, 500), email.subject.slice(0, 200), email.html, email.text, now, now],
    conn,
  );
}

type OutboxRow = { id: number; to_address: string; subject: string; html: string; text_body: string; attempts: number };

/**
 * Sends waiting emails. Safe to call often: only one run happens at a time per
 * server, and a call made during a run makes it check once more at the end.
 */
export function flushOutbox(): Promise<void> {
  if (!features.email) return Promise.resolve();
  if (g.__pcFlushing) {
    g.__pcFlushAgain = true;
    return g.__pcFlushing;
  }
  g.__pcFlushing = (async () => {
    const transport = mailer();
    if (!transport) return;
    do {
      g.__pcFlushAgain = false;
      const rows = await select<OutboxRow>(
        "SELECT * FROM email_outbox WHERE sent_at IS NULL AND attempts < 5 AND next_try_at <= ? ORDER BY id LIMIT 20",
        [new Date()],
      );
      for (const row of rows) {
        // Claim the email first so a second server process can't send it too
        const claim = await run(
          "UPDATE email_outbox SET next_try_at = ? WHERE id = ? AND sent_at IS NULL AND next_try_at <= ?",
          [new Date(Date.now() + 5 * 60_000), row.id, new Date()],
        );
        if (claim.affectedRows !== 1) continue;
        try {
          await transport.sendMail({
            from: env.smtp.from,
            to: row.to_address,
            subject: row.subject,
            html: row.html,
            text: row.text_body,
          });
          await run("UPDATE email_outbox SET sent_at = ?, attempts = attempts + 1, last_error = NULL WHERE id = ?", [
            new Date(),
            row.id,
          ]);
        } catch (e) {
          // Wait longer after each failure: 1, 4, 9, 16 minutes
          const wait = (row.attempts + 1) ** 2 * 60_000;
          await run("UPDATE email_outbox SET attempts = attempts + 1, last_error = ?, next_try_at = ? WHERE id = ?", [
            String((e as Error)?.message ?? e).slice(0, 500),
            new Date(Date.now() + wait),
            row.id,
          ]);
          console.error("[mail] could not send email", row.id, (e as Error)?.message);
        }
      }
    } while (g.__pcFlushAgain);
  })()
    .catch((e) => console.error("[mail] outbox error", e))
    .finally(() => {
      g.__pcFlushing = undefined;
    });
  return g.__pcFlushing;
}

/* --------------------------------- Templates -------------------------------- */

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const outletName = (id: string) => LOCATIONS.find((l) => l.id === id)?.name ?? id;

function itemsTable(order: Order) {
  const rows = order.items
    .map(
      (i) =>
        `<tr><td style="padding:6px 0;color:#1c1a1b">${i.qty} × ${esc(i.name)}<br><span style="color:#7a7476;font-size:13px">${esc(
          i.variantLabel,
        )}</span></td><td style="padding:6px 0;text-align:right;white-space:nowrap">${rupees(i.lineTotal)}</td></tr>`,
    )
    .join("");
  const t = order.totals;
  const line = (label: string, value: string, bold = false) =>
    `<tr><td style="padding:4px 0;${bold ? "font-weight:700" : "color:#555"}">${label}</td><td style="padding:4px 0;text-align:right;${bold ? "font-weight:700" : ""}">${value}</td></tr>`;
  return `<table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:15px">${rows}
    <tr><td colspan="2" style="border-top:1px solid #e6dfd9;padding-top:6px"></td></tr>
    ${line("Item total", rupees(t.itemTotal))}
    ${t.discount ? line(`Offer ${esc(order.coupon?.code ?? "")}`, `− ${rupees(t.discount)}`) : ""}
    ${order.fulfilment === "delivery" ? line("Delivery fee", t.deliveryFee === null ? "Confirmed by the cafe" : rupees(t.deliveryFee)) : ""}
    ${t.packagingFee ? line("Packaging", rupees(t.packagingFee)) : ""}
    ${line("To pay", rupees(t.grandTotal), true)}
  </table>`;
}

function layout(title: string, intro: string, body: string, siteUrl: string, orderId: string) {
  return `<!doctype html><html><body style="margin:0;background:#f6ede3;font-family:Arial,Helvetica,sans-serif;color:#1c1a1b">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f6ede3;padding:24px 12px"><tr><td align="center">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:14px;overflow:hidden">
    <tr><td style="background:#1c1a1b;padding:20px 24px;color:#f6ede3;font-size:20px;font-weight:700">Partner's Cafe
      <div style="font-size:12px;color:#ec4560;letter-spacing:2px;font-weight:600;margin-top:4px">TASTE OF BROTHERHOOD</div></td></tr>
    <tr><td style="padding:24px">
      <h1 style="margin:0 0 8px;font-size:22px">${title}</h1>
      <p style="margin:0 0 18px;color:#444;line-height:1.5">${intro}</p>
      ${body}
      <p style="margin:24px 0 0"><a href="${siteUrl}/orders/${encodeURIComponent(orderId)}"
        style="display:inline-block;background:#ec4560;color:#fff;text-decoration:none;font-weight:700;padding:12px 20px;border-radius:12px">Track your order</a></p>
    </td></tr>
    <tr><td style="padding:16px 24px;background:#faf6f2;color:#7a7476;font-size:12px;line-height:1.5">
      Questions? Call ${esc(CONTACT.phoneDisplay)}. You're getting this email because you placed an order at Partner's Cafe.
    </td></tr>
  </table></td></tr></table></body></html>`;
}

function orderSummaryText(order: Order) {
  return [
    ...order.items.map((i) => `${i.qty} x ${i.name} (${i.variantLabel}) - ${rupees(i.lineTotal)}`),
    `To pay: ${rupees(order.totals.grandTotal)} (${PAYMENT_LABELS[order.paymentMethod]})`,
  ].join("\n");
}

/** "Order placed" email for the customer and "new order" email for the cafe. */
export function orderPlacedEmails(order: Order, siteUrl: string): Email[] {
  const how =
    order.fulfilment === "delivery"
      ? `Delivery to ${esc([order.address?.line1, order.address?.line2, order.address?.city].filter(Boolean).join(", "))}`
      : `Pickup from Partner's Cafe, ${esc(outletName(order.outletId))}`;
  const customer: Email = {
    to: [order.contact.email],
    subject: `Order ${order.id} placed — Partner's Cafe`,
    html: layout(
      "Thanks, your order is placed!",
      `Order <b>${esc(order.id)}</b> has reached Partner's Cafe, ${esc(outletName(order.outletId))}. We'll email you when the cafe confirms it.<br>${how}<br>Payment: ${esc(
        PAYMENT_LABELS[order.paymentMethod],
      )}`,
      itemsTable(order),
      siteUrl,
      order.id,
    ),
    text: `Thanks, your order ${order.id} is placed at Partner's Cafe, ${outletName(order.outletId)}.\n${how.replace(/&[a-z#0-9]+;/g, "")}\n\n${orderSummaryText(order)}\n\nTrack it: ${siteUrl}/orders/${order.id}`,
  };
  const cafe: Email = {
    to: env.adminNotifyEmails,
    subject: `🔔 New order ${order.id} · ${rupees(order.totals.grandTotal)} · ${outletName(order.outletId)}`,
    html: `<div style="font-family:Arial,sans-serif;font-size:15px;color:#1c1a1b">
      <h2 style="margin:0 0 8px">New ${order.fulfilment} order ${esc(order.id)}</h2>
      <p style="margin:0 0 12px">${esc(order.contact.name)} · ${esc(order.contact.phone)} · ${esc(order.contact.email)}<br>${how}
      ${order.instructions ? `<br>Note: ${esc(order.instructions)}` : ""}</p>${itemsTable(order)}
      <p><a href="${siteUrl}/admin/orders">Open the admin panel</a> to accept it.</p></div>`,
    text: `New ${order.fulfilment} order ${order.id}\n${order.contact.name} ${order.contact.phone}\n\n${orderSummaryText(order)}\n\n${siteUrl}/admin/orders`,
  };
  return [customer, cafe];
}

const STATUS_MESSAGE: Partial<Record<OrderStatus, string>> = {
  confirmed: "The cafe has accepted your order and will start preparing it shortly.",
  "out-for-delivery": "Your order is on its way. Please keep cash ready if you're paying on delivery.",
  ready: "Your order is ready. Please collect it from the outlet.",
  delivered: "Your order has been delivered. Enjoy your meal!",
  "picked-up": "Thanks for picking up your order. Enjoy your meal!",
  cancelled: "Your order has been cancelled.",
};

/** Customer email when the cafe moves the order along. null for steps that don't need an email. */
export function orderStatusEmail(order: Order, siteUrl: string, note?: string): Email | null {
  const message = STATUS_MESSAGE[order.status];
  if (!message) return null;
  const label = STATUS_LABEL[order.status];
  return {
    to: [order.contact.email],
    subject: `Order ${order.id}: ${label} — Partner's Cafe`,
    html: layout(
      label,
      `${message}${note ? `<br>Note from the cafe: ${esc(note)}` : ""}`,
      itemsTable(order),
      siteUrl,
      order.id,
    ),
    text: `Order ${order.id}: ${label}\n${message}${note ? `\nNote from the cafe: ${note}` : ""}\n\nTrack it: ${siteUrl}/orders/${order.id}`,
  };
}
