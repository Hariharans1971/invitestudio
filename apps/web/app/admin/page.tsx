"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";

/**
 * Minimal platform administration (FR-ADM-001..010).
 * Least privilege: admin-only data; every destructive action is logged server-side.
 * No accounting/ERP features; no ability to mark payments verified (FR-ADM-008).
 */

type Overview = Awaited<ReturnType<typeof api.adminOverview>>;
type AdminOrder = Awaited<ReturnType<typeof api.adminOrders>>["orders"][number];
type Report = Awaited<ReturnType<typeof api.adminReports>>["reports"][number];
type AuditEvent = Awaited<ReturnType<typeof api.adminAudit>>["events"][number];
type AdminInvoice = Awaited<ReturnType<typeof api.adminInvoices>>["invoices"][number];

export default function AdminPage() {
  const [ready, setReady] = useState(false);
  const [denied, setDenied] = useState(false);
  const [overview, setOverview] = useState<Overview | null>(null);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [audit, setAudit] = useState<AuditEvent[]>([]);
  const [invoices, setInvoices] = useState<AdminInvoice[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const me = await api.me();
      if (!me.user?.is_admin) {
        setDenied(true);
        setReady(true);
        return;
      }
      const [o, ord, rep, aud, inv] = await Promise.all([
        api.adminOverview(),
        api.adminOrders(),
        api.adminReports(),
        api.adminAudit(),
        api.adminInvoices(),
      ]);
      setOverview(o);
      setOrders(ord.orders);
      setReports(rep.reports);
      setAudit(aud.events);
      setInvoices(inv.invoices);
      setReady(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load admin data");
      setReady(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function resolveReport(id: string, action: "unpublish" | "dismiss") {
    try {
      await api.adminResolveReport(id, action);
      setNotice(`Report ${action === "unpublish" ? "resolved (invitation unpublished)" : "dismissed"}.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action failed");
    }
  }

  async function regenerate(invoiceId: string) {
    try {
      await api.adminRegenerateInvoice(invoiceId);
      setNotice("Invoice regenerated.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Regeneration failed");
    }
  }

  if (!ready) {
    return <main className="mx-auto max-w-4xl px-4 py-12"><p className="text-[var(--is-color-ink-600)]">Loading…</p></main>;
  }
  if (denied) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl">Administrator access required</h1>
        <p className="mt-2 text-[var(--is-color-ink-700)]">Sign in with an administrator account, or return to your dashboard.</p>
        <Link href="/dashboard" className="mt-4 inline-block underline">Go to dashboard</Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl tracking-tight">Administration</h1>
        <span className="rounded-full bg-[#f7edd6] px-3 py-1 text-xs font-medium text-[var(--is-color-semantic-warning)]">
          Test-mode platform
        </span>
      </div>
      <p className="mt-1 text-sm text-[var(--is-color-ink-600)]">
        Least-privilege operational view. Payments cannot be marked verified here; every action is audit-logged.
      </p>

      {error && <p role="alert" className="mt-4 rounded-[8px] bg-[#f7e2e0] px-3 py-2 text-sm text-[var(--is-color-semantic-danger)]">{error}</p>}
      {notice && <p role="status" className="mt-4 rounded-[8px] bg-[#e3f2e9] px-3 py-2 text-sm text-[var(--is-color-semantic-success)]">{notice}</p>}

      {overview && (
        <section className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ["Invitations", overview.invitations],
            ["Orders", overview.orders],
            ["Paid orders", overview.paidOrders],
            ["Open reports", overview.openReports],
          ].map(([label, value]) => (
            <div key={label} className="rounded-[10px] border border-[var(--is-color-ink-800)]/12 bg-white p-4">
              <p className="text-xs text-[var(--is-color-ink-600)]">{label}</p>
              <p className="font-display text-2xl">{value}</p>
            </div>
          ))}
        </section>
      )}

      <section className="mt-8">
        <h2 className="font-display text-xl">Content reports</h2>
        {reports.length === 0 ? (
          <p className="mt-2 text-sm text-[var(--is-color-ink-600)]">No reports.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {reports.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[var(--is-color-ink-800)]/12 bg-white p-3 text-sm">
                <div>
                  <p>{r.reason || "(no reason given)"}</p>
                  <p className="mt-0.5 font-mono text-xs text-[var(--is-color-ink-600)]">
                    invitation {r.invitationId.slice(0, 8)}… · {new Date(r.createdAt).toLocaleString()} · {r.status}
                  </p>
                </div>
                {r.status === "open" && (
                  <div className="flex gap-2">
                    <button onClick={() => resolveReport(r.id, "unpublish")} className="rounded-[8px] bg-[var(--is-color-semantic-danger)] px-3 py-1.5 text-xs font-medium text-white">
                      Unpublish
                    </button>
                    <button onClick={() => resolveReport(r.id, "dismiss")} className="rounded-[8px] border border-[var(--is-color-ink-800)]/25 px-3 py-1.5 text-xs font-medium">
                      Dismiss
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-8">
        <h2 className="font-display text-xl">Orders</h2>
        <div className="mt-3 overflow-x-auto rounded-[10px] border border-[var(--is-color-ink-800)]/12 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--is-color-ink-800)]/10 text-xs text-[var(--is-color-ink-600)]">
              <tr>
                <th className="px-3 py-2 font-medium">Reference</th>
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="px-3 py-2 font-medium">Amount</th>
                <th className="px-3 py-2 font-medium">Provider</th>
                <th className="px-3 py-2 font-medium">Created</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.reference} className="border-b border-[var(--is-color-ink-800)]/6 last:border-0">
                  <td className="px-3 py-2 font-mono text-xs">{o.reference}</td>
                  <td className="px-3 py-2 capitalize">{o.status}</td>
                  <td className="px-3 py-2">₹{(o.amountPaise / 100).toFixed(2)}</td>
                  <td className="px-3 py-2">{o.provider}</td>
                  <td className="px-3 py-2 text-xs">{new Date(o.createdAt).toLocaleString()}</td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr><td colSpan={5} className="px-3 py-4 text-center text-[var(--is-color-ink-600)]">No orders.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-xl">Invoices</h2>
        <ul className="mt-3 space-y-2">
          {invoices.map((i) => (
            <li key={i.id} className="flex items-center justify-between rounded-[10px] border border-[var(--is-color-ink-800)]/12 bg-white p-3 text-sm">
              <span className="font-mono text-xs">{i.reference} · v{i.version}</span>
              <span className="flex items-center gap-3">
                <span className={`rounded-full px-2.5 py-0.5 text-xs ${i.status === "generated" ? "bg-[#e3f2e9] text-[var(--is-color-semantic-success)]" : "bg-[#f7e2e0] text-[var(--is-color-semantic-danger)]"}`}>
                  {i.status}
                </span>
                <a href={`/api/invoices/${i.id}/download`} className="underline">Download</a>
                <button onClick={() => regenerate(i.id)} className="underline">Regenerate</button>
              </span>
            </li>
          ))}
          {invoices.length === 0 && <p className="mt-2 text-sm text-[var(--is-color-ink-600)]">No invoices.</p>}
        </ul>
      </section>

      <section className="mt-8 mb-12">
        <h2 className="font-display text-xl">Audit log</h2>
        <ul className="mt-3 space-y-1 text-xs text-[var(--is-color-ink-700)]">
          {audit.slice(0, 40).map((e, i) => (
            <li key={i} className="rule flex flex-wrap gap-2 pt-2">
              <span className="font-mono">{new Date(e.createdAt).toLocaleString()}</span>
              <span className="font-medium">{e.action}</span>
              <span className="text-[var(--is-color-ink-600)]">actor {e.actor.slice(0, 8)}…</span>
              {e.target && <span className="font-mono text-[var(--is-color-ink-600)]">{e.target.slice(0, 12)}</span>}
              {e.detail && <span className="text-[var(--is-color-ink-600)]">{e.detail}</span>}
            </li>
          ))}
          {audit.length === 0 && <p className="mt-2 text-sm text-[var(--is-color-ink-600)]">No audit events.</p>}
        </ul>
      </section>
    </main>
  );
}
