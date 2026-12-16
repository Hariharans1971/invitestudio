"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, type OrderInfo } from "@/lib/api";

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderInfo[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.orders().then((r) => setOrders(r.orders)).catch((e) => setError(e.message));
  }, []);

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Link href="/dashboard" className="text-sm text-[var(--is-color-ink-600)] underline-offset-4 hover:underline">← Dashboard</Link>
      <h1 className="font-display mt-3 text-3xl tracking-tight">Orders &amp; invoices</h1>
      <p className="mt-1 text-sm text-[var(--is-color-ink-600)]">
        All transactions are Razorpay <strong>test mode</strong>. Invoices are marked as test documents.
      </p>

      {error && <p className="mt-6 text-[var(--is-color-semantic-danger)]">{error}</p>}
      {!error && !orders && <p className="mt-8 text-[var(--is-color-ink-600)]">Loading…</p>}
      {orders?.length === 0 && (
        <p className="mt-8 rounded-[14px] border border-dashed border-[var(--is-color-ink-800)]/25 p-8 text-center text-[var(--is-color-ink-600)]">
          No orders yet.
        </p>
      )}

      <ul className="mt-6 space-y-3">
        {orders?.map((o) => (
          <li key={o.id} className="rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-sm">{o.reference}</span>
              <span className={`rounded-full px-3 py-0.5 text-xs font-medium capitalize ${
                o.status === "paid" ? "bg-[#e3f2e9] text-[var(--is-color-semantic-success)]" : "bg-[var(--is-color-paper-200)] text-[var(--is-color-ink-700)]"
              }`}>
                {o.status}
              </span>
              <span className="font-display">₹{(o.amountPaise / 100).toFixed(2)}</span>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--is-color-ink-600)]">
              <span>{new Date(o.createdAt).toLocaleString()} · {o.provider} test</span>
              <span className="flex gap-3">
                {o.invoice && o.invoice.status === "generated" && (
                  <a
                    href={`${process.env.NEXT_PUBLIC_API_BASE_URL ?? ""}/api/invoices/${o.invoice.id}/download`}
                    className="underline"
                  >
                    Download invoice {o.invoice.reference} (v{o.invoice.version})
                  </a>
                )}
                {o.invoice && o.invoice.status === "generation_failed" && (
                  <button
                    className="underline"
                    onClick={async () => {
                      await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL ?? ""}/api/invoices/${o.invoice!.id}/regenerate`, {
                        method: "POST",
                        credentials: "include",
                      });
                      const r = await api.orders();
                      setOrders(r.orders);
                    }}
                  >
                    Retry invoice generation
                  </button>
                )}
                <Link href={`/create?invitation=${o.invitationId}`} className="underline">Open invitation</Link>
              </span>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
