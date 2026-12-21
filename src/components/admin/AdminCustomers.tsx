"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { rupees } from "@/lib/pricing";
import { useAllOrders, useCustomers } from "@/hooks/useAdmin";
import { AdminPageHeader } from "@/components/admin/ui";

export function AdminCustomers() {
  const users = useCustomers();
  const orders = useAllOrders();
  const [q, setQ] = useState("");

  const rows = useMemo(() => {
    const query = q.trim().toLowerCase();
    return users
      .map((u) => {
        const mine = orders.filter((o) => o.userId === u.id && o.status !== "cancelled");
        return {
          id: u.id,
          name: u.name,
          email: u.email,
          phone: u.phone,
          joined: u.createdAt,
          orders: mine.length,
          spent: mine.reduce((s, o) => s + o.totals.grandTotal, 0),
          last: mine[0]?.createdAt,
        };
      })
      .filter((r) => !query || [r.name, r.email, r.phone].some((v) => v.toLowerCase().includes(query)))
      .sort((a, b) => b.spent - a.spent);
  }, [users, orders, q]);

  const date = (iso?: string) =>
    iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";

  return (
    <>
      <AdminPageHeader
        title="Customers"
        subtitle={`${users.length} registered customer${users.length === 1 ? "" : "s"}`}
      />
      <label className="relative mb-5 flex max-w-md items-center">
        <span className="sr-only">Search customers</span>
        <Search className="pointer-events-none absolute left-3.5 size-4 text-muted" aria-hidden="true" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Name, email or phone"
          className="h-11 w-full rounded-xl border border-line bg-surface pr-3 pl-10 text-sm outline-none placeholder:text-muted focus:border-coral"
        />
      </label>
      {rows.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line p-8 text-center text-sm text-muted">
          No customers yet.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line">
          <table className="w-full min-w-[44rem] text-left text-sm">
            <thead className="bg-surface text-xs tracking-[0.06em] text-muted uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Phone</th>
                <th className="px-4 py-3 text-right font-semibold">Orders</th>
                <th className="px-4 py-3 text-right font-semibold">Spent</th>
                <th className="px-4 py-3 font-semibold">Last order</th>
                <th className="px-4 py-3 font-semibold">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-surface">
                  <td className="px-4 py-3">
                    <p className="font-semibold">{r.name}</p>
                    <p className="text-xs text-muted">{r.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <a href={`tel:+91${r.phone}`} className="hover:text-coral-300">
                      {r.phone}
                    </a>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">{r.orders}</td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">{rupees(r.spent)}</td>
                  <td className="px-4 py-3 text-muted">{date(r.last)}</td>
                  <td className="px-4 py-3 text-muted">{date(r.joined)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
