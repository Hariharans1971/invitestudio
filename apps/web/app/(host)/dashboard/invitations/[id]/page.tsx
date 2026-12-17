"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import QRCode from "qrcode";
import { api } from "@/lib/api";

type Details = Awaited<ReturnType<typeof api.invitationDetails>>;
type Responses = Awaited<ReturnType<typeof api.responses>>;
type TaskItem = { id: string; title: string; category: string; done: boolean };

export default function InvitationDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [details, setDetails] = useState<Details | null>(null);
  const [responses, setResponses] = useState<Responses | null>(null);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [newTask, setNewTask] = useState("");
  const [newCategory, setNewCategory] = useState("general");
  const [qrUrl, setQrUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [d, r, t] = await Promise.all([api.invitationDetails(id), api.responses(id), api.tasks(id)]);
      setDetails(d);
      setResponses(r);
      setTasks(t.tasks);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  const slug = details?.invitation.slug;
  useEffect(() => {
    if (!slug || typeof window === "undefined") return;
    const url = `${window.location.origin}/i/${slug}`;
    QRCode.toDataURL(url, { width: 280, margin: 2, color: { dark: "#1f1a14", light: "#fdfbf6" } })
      .then(setQrUrl)
      .catch(() => setQrUrl(null));
  }, [slug]);

  if (error) return <main className="mx-auto max-w-3xl px-4 py-12"><p className="text-[var(--is-color-semantic-danger)]">{error}</p><Link href="/dashboard" className="underline">Dashboard</Link></main>;
  if (!details || !responses) return <main className="mx-auto max-w-3xl px-4 py-12"><p>Loading…</p></main>;

  const inv = details.invitation;
  const publicUrl = typeof window !== "undefined" ? `${window.location.origin}/i/${inv.slug}` : `/i/${inv.slug}`;

  async function act(fn: () => Promise<unknown>, message: string) {
    try {
      await fn();
      setNotice(message);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action failed");
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Link href="/dashboard" className="text-sm text-[var(--is-color-ink-600)] underline-offset-4 hover:underline">← Dashboard</Link>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl tracking-tight">{inv.title || "(untitled invitation)"}</h1>
          <p className="mt-1 text-sm text-[var(--is-color-ink-600)] capitalize">
            {inv.category} · <span className="capitalize">{inv.status}</span>
            {inv.entitlementEnd ? ` · valid until ${inv.entitlementEnd}` : ""}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href={`/create?invitation=${id}`} className="rounded-[8px] border border-[var(--is-color-ink-800)]/25 px-3 py-1.5 text-sm font-medium hover:bg-[var(--is-color-paper-200)]">
            Edit
          </Link>
          {inv.status === "published" ? (
            <button onClick={() => act(() => api.unpublish(id), "Invitation unpublished.")} className="rounded-[8px] border border-[var(--is-color-ink-800)]/25 px-3 py-1.5 text-sm font-medium hover:bg-[var(--is-color-paper-200)]">
              Unpublish
            </button>
          ) : details.entitlementActive ? (
            <button onClick={() => act(() => api.publish(id), "Invitation published.")} className="rounded-[8px] bg-[var(--is-color-terracotta-600)] px-3 py-1.5 text-sm font-medium text-[var(--is-color-paper-50)]">
              Publish
            </button>
          ) : null}
        </div>
      </div>

      {notice && <p className="mt-4 rounded-[8px] bg-[#e3f2e9] px-3 py-2 text-sm text-[var(--is-color-semantic-success)]" role="status">{notice}</p>}

      {/* Paid but unpublished recovery (FR-PAY-006) */}
      {inv.hasPaidOrder && inv.status !== "published" && details.entitlementActive && (
        <div className="mt-4 rounded-[10px] bg-[#f7edd6] p-4 text-sm">
          <p className="font-medium">Payment verified — finish publishing</p>
          <p className="mt-1 text-[var(--is-color-ink-700)]">Your purchase is safe. Publishing again requires no new payment.</p>
          <button onClick={() => act(() => api.publish(id), "Invitation published.")} className="mt-2 rounded-[8px] bg-[var(--is-color-terracotta-600)] px-3 py-1.5 text-sm font-medium text-[var(--is-color-paper-50)]">
            Finish publishing
          </button>
        </div>
      )}

      {inv.slug && inv.status === "published" && (
        <section className="mt-6 rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-5">
          <h2 className="font-display text-lg">Share</h2>
          <div className="mt-3 flex flex-wrap items-start gap-5">
            <div className="min-w-0 flex-1">
              <p className="break-all rounded-[8px] bg-[var(--is-color-paper-100)] p-3 font-mono text-xs">{publicUrl}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => navigator.clipboard?.writeText(publicUrl).then(() => setNotice("Link copied."))}
                  className="rounded-[8px] border border-[var(--is-color-ink-800)]/25 px-3 py-1.5 text-sm font-medium hover:bg-[var(--is-color-paper-200)]"
                >
                  Copy link
                </button>
                <Link
                  href={`/i/${inv.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-[8px] border border-[var(--is-color-ink-800)]/25 px-3 py-1.5 text-sm font-medium hover:bg-[var(--is-color-paper-200)]"
                >
                  Open invitation ↗
                </Link>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`You're invited! ${inv.title} — ${publicUrl}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-[8px] bg-[var(--is-color-leaf-700)] px-3 py-1.5 text-sm font-medium text-white"
                >
                  Share on WhatsApp
                </a>
                {qrUrl && (
                  <a
                    href={qrUrl}
                    download={`invitestudio-qr-${inv.slug}.png`}
                    className="rounded-[8px] border border-[var(--is-color-ink-800)]/25 px-3 py-1.5 text-sm font-medium hover:bg-[var(--is-color-paper-200)]"
                  >
                    Download QR
                  </a>
                )}
              </div>
              <p className="mt-2 text-xs text-[var(--is-color-ink-600)]">
                Edits after publishing keep this same link — guests never need a new one.
              </p>
            </div>
            {qrUrl && (
              <img
                src={qrUrl}
                alt={`QR code for ${inv.title}`}
                className="h-24 w-24 shrink-0 rounded-[10px] border border-[var(--is-color-ink-800)]/15 bg-white p-1"
              />
            )}
          </div>
        </section>
      )}

      {/* Headcounts — no pending metric (C4/C5) */}
      <section className="mt-6 rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg">Guest responses</h2>
          <a href={api.responsesCsvUrl(id)} className="rounded-[8px] border border-[var(--is-color-ink-800)]/25 px-3 py-1.5 text-sm font-medium hover:bg-[var(--is-color-paper-200)]">
            Export CSV
          </a>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-[10px] bg-[var(--is-color-paper-100)] p-3">
            <p className="text-xs text-[var(--is-color-ink-600)]">Responses</p>
            <p className="font-display text-2xl">{responses.submissionCount}</p>
          </div>
          <div className="rounded-[10px] bg-[var(--is-color-paper-100)] p-3">
            <p className="text-xs text-[var(--is-color-ink-600)]">People</p>
            <p className="font-display text-2xl">{responses.totalAttendees}</p>
          </div>
          {responses.ceremonies.map((c) => (
            <div key={c.id} className="rounded-[10px] bg-[var(--is-color-paper-100)] p-3">
              <p className="truncate text-xs text-[var(--is-color-ink-600)]">{c.name}</p>
              <p className="font-display text-2xl">{responses.perCeremony[c.id] ?? 0}</p>
            </div>
          ))}
        </div>

        {responses.submissions.length === 0 ? (
          <p className="mt-4 text-sm text-[var(--is-color-ink-600)]">No responses yet — share your invitation to start collecting.</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {responses.submissions.map((s) => (
              <li key={s.id} className="rounded-[10px] border border-[var(--is-color-ink-800)]/10 p-3 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium">
                    {s.representativeName || "Individual guest"}
                    {s.mode === "family" && <span className="ml-2 text-xs text-[var(--is-color-ink-600)]">family · {s.attendeeCount} people</span>}
                  </span>
                  <span className="text-xs text-[var(--is-color-ink-600)]">{new Date(s.submittedAt).toLocaleDateString()}</span>
                </div>
                <p className="mt-1 text-xs text-[var(--is-color-ink-700)]">
                  {s.attendance.map((a) => {
                    const cer = responses.ceremonies.find((c) => c.id === a.ceremonyId);
                    return `${cer?.name ?? a.ceremonyId}: ${a.count}`;
                  }).join(" · ")}
                </p>
                {s.message && <p className="mt-1 text-xs italic text-[var(--is-color-ink-600)]">“{s.message}”</p>}
                {s.possibleDuplicate && (
                  <p className="mt-1 text-xs text-[var(--is-color-semantic-warning)]">
                    ⚠ Possible duplicate (same family name) — please verify. This is a best-effort hint, not a rejection.
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Event planning checklist (Phase 18) */}
      <section className="mt-6 rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-5">
        <h2 className="font-display text-lg">Event checklist</h2>
        <p className="mt-1 text-xs text-[var(--is-color-ink-600)]">
          Track venue, catering, ritual, and guest tasks alongside your ceremony schedule.
        </p>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (newTask.trim().length < 2) return;
            await act(() => api.createTask(id, newTask.trim(), newCategory), "Checklist item added.");
            setNewTask("");
          }}
          className="mt-3 flex flex-wrap gap-2"
        >
          <input
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            maxLength={120}
            placeholder="Add task (e.g. Confirm banana leaf caterer)"
            aria-label="New checklist task"
            className="min-w-[200px] flex-1 rounded-[8px] border border-[var(--is-color-ink-800)]/20 px-3 py-1.5 text-sm"
          />
          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            aria-label="Task category"
            className="rounded-[8px] border border-[var(--is-color-ink-800)]/20 px-2.5 py-1.5 text-sm"
          >
            <option value="general">General</option>
            <option value="venue">Venue</option>
            <option value="catering">Catering</option>
            <option value="rituals">Rituals</option>
            <option value="guests">Guests</option>
          </select>
          <button
            type="submit"
            className="rounded-[8px] bg-[var(--is-color-terracotta-600)] px-3.5 py-1.5 text-sm font-medium text-[var(--is-color-paper-50)]"
          >
            Add task
          </button>
        </form>
        {tasks.length === 0 ? (
          <p className="mt-3 text-xs text-[var(--is-color-ink-600)]">No checklist items yet.</p>
        ) : (
          <ul className="mt-3 space-y-1.5">
            {tasks.map((task) => (
              <li
                key={task.id}
                className="flex items-center justify-between gap-2 rounded-[8px] border border-[var(--is-color-ink-800)]/10 px-3 py-2 text-sm"
              >
                <label className="flex cursor-pointer items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={task.done}
                    onChange={() => act(() => api.patchTask(id, task.id, { done: !task.done }), "Checklist updated.")}
                    className="h-4 w-4 accent-[var(--is-color-terracotta-600)]"
                  />
                  <span className={task.done ? "line-through text-[var(--is-color-ink-600)]" : ""}>{task.title}</span>
                  <span className="rounded-full bg-[var(--is-color-paper-100)] px-2 py-0.5 text-[10px] uppercase tracking-wider text-[var(--is-color-ink-600)]">
                    {task.category}
                  </span>
                </label>
                <button
                  type="button"
                  onClick={() => act(() => api.deleteTask(id, task.id), "Checklist item removed.")}
                  className="text-xs text-[var(--is-color-ink-600)] hover:text-[var(--is-color-semantic-danger)]"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Orders & invoices */}
      {details.orders.length > 0 && (
        <section className="mt-6 rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-5">
          <h2 className="font-display text-lg">Orders</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {details.orders.map((o) => (
              <li key={o.reference} className="flex items-center justify-between">
                <span className="font-mono text-xs">{o.reference}</span>
                <span className="capitalize">{o.status}</span>
                <span>₹{(o.amountPaise / 100).toFixed(2)}</span>
              </li>
            ))}
          </ul>
          {details.invoices.length > 0 && (
            <p className="mt-3 text-xs text-[var(--is-color-ink-600)]">
              Test invoices: {details.invoices.map((i) => `${i.reference} (v${i.version}, ${i.status})`).join(", ")} — download from{" "}
              <Link href="/dashboard/orders" className="underline">Orders</Link>.
            </p>
          )}
        </section>
      )}
    </main>
  );
}
