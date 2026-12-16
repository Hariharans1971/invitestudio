"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { api, type InvitationSummary, type OrderInfo } from "@/lib/api";

type Phase = "loading" | "summary" | "paying" | "verifying" | "publishing" | "success" | "failed" | "error";

function CheckoutInner() {
  const params = useParams<{ invitationId: string }>();
  const router = useRouter();
  const invitationId = params.invitationId;

  const [phase, setPhase] = useState<Phase>("loading");
  const [invitation, setInvitation] = useState<InvitationSummary | null>(null);
  const [order, setOrder] = useState<OrderInfo | null>(null);
  const [invoiceRef, setInvoiceRef] = useState<string | null>(null);
  const [slug, setSlug] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pollTries, setPollTries] = useState(0);

  // Load invitation + create (or resume) order
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { invitation: inv } = await api.getInvitation(invitationId);
        if (cancelled) return;
        setInvitation(inv);
        const res = await api.createOrder(invitationId);
        if (cancelled) return;
        setOrder(res.order);
        setPhase("summary");
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not start checkout");
          setPhase("error");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [invitationId]);

  const payAndPublish = useCallback(async () => {
    if (!order) return;
    setPhase("paying");
    setError(null);
    try {
      // TEST MODE: simulate a successful Razorpay test checkout.
      // When real test credentials are configured (provider=razorpay), this is
      // replaced by the Razorpay Checkout script; verification logic is identical.
      await api.mockPay(order.id, "success");
      setPhase("verifying");

      // Verify (server-authoritative). Retry a few times like a webhook delay.
      let verified = false;
      for (let i = 0; i < 5 && !verified; i++) {
        const res = await api.verifyPayment(order.id);
        if (res.status === "paid") {
          verified = true;
          if (res.invoice?.reference) setInvoiceRef(res.invoice.reference);
        } else {
          await new Promise((r) => setTimeout(r, 600));
        }
      }
      if (!verified) {
        setPhase("failed");
        setError("Payment could not be confirmed yet. Your draft is safe — check your dashboard in a moment.");
        return;
      }

      setPhase("publishing");
      const { invitation: published } = await api.publish(invitationId);
      setSlug(published.slug);
      setPhase("success");
      router.refresh();
    } catch (err) {
      setPhase("failed");
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }, [order, invitationId, router]);

  // Recovery: payment verified but publish failed → retry without new payment
  const finishPublishing = useCallback(async () => {
    setPhase("publishing");
    try {
      const { invitation: published } = await api.publish(invitationId);
      setSlug(published.slug);
      setPhase("success");
    } catch (err) {
      setPhase("failed");
      setError(err instanceof Error ? err.message : "Publish failed");
    }
  }, [invitationId]);

  return (
    <div className="flex min-h-screen items-center justify-center px-5 py-12">
      <div className="w-full max-w-md">
        <Link href="/" className="font-display text-2xl">
          Invite<span className="text-[var(--is-color-terracotta-600)]">Studio</span>
        </Link>

        <div className="mt-6 rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-6">
          <p className="rounded-[8px] bg-[#f7edd6] px-3 py-2 text-center text-xs font-medium text-[var(--is-color-semantic-warning)]">
            TEST MODE — no real payment is processed
          </p>

          {phase === "loading" && <p className="mt-6 text-center text-[var(--is-color-ink-600)]">Preparing your checkout…</p>}

          {phase === "error" && (
            <div className="mt-6 text-center">
              <p className="text-[var(--is-color-semantic-danger)]">{error}</p>
              <Link href="/dashboard" className="mt-4 inline-block underline">Go to dashboard</Link>
            </div>
          )}

          {phase === "summary" && order && invitation && (
            <>
              <h1 className="font-display mt-5 text-2xl">Publish your invitation</h1>
              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between"><dt className="text-[var(--is-color-ink-600)]">Invitation</dt><dd className="font-medium">{invitation.title || "(untitled)"}</dd></div>
                <div className="flex justify-between"><dt className="text-[var(--is-color-ink-600)]">Category</dt><dd className="capitalize">{invitation.category}</dd></div>
                <div className="flex justify-between"><dt className="text-[var(--is-color-ink-600)]">Design</dt><dd>{invitation.templateId}</dd></div>
                <div className="flex justify-between"><dt className="text-[var(--is-color-ink-600)]">Hosting</dt><dd>12 months from publish</dd></div>
                <div className="rule flex justify-between pt-2 text-base"><dt className="font-medium">Total</dt><dd className="font-display text-lg">₹99.00</dd></div>
              </dl>
              <p className="mt-2 text-right text-xs text-[var(--is-color-ink-600)]">One-time · order {order.reference}</p>
              <button
                onClick={payAndPublish}
                className="mt-5 min-h-12 w-full rounded-[8px] bg-[var(--is-color-terracotta-600)] font-medium text-[var(--is-color-paper-50)] hover:bg-[var(--is-color-terracotta-500)]"
              >
                Pay ₹99 &amp; publish (test)
              </button>
              <Link href={`/create?invitation=${invitationId}`} className="mt-3 block text-center text-sm text-[var(--is-color-ink-600)] underline-offset-4 hover:underline">
                Back to editor
              </Link>
            </>
          )}

          {(phase === "paying" || phase === "verifying" || phase === "publishing") && (
            <div className="mt-8 text-center" aria-live="polite">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-[var(--is-color-terracotta-600)] border-t-transparent" />
              <p className="mt-4 text-sm text-[var(--is-color-ink-700)]">
                {phase === "paying" && "Processing test payment…"}
                {phase === "verifying" && "Verifying payment…"}
                {phase === "publishing" && "Publishing your invitation…"}
              </p>
            </div>
          )}

          {phase === "failed" && (
            <div className="mt-6 text-center">
              <p className="text-[var(--is-color-semantic-danger)]">{error}</p>
              <div className="mt-4 flex flex-col gap-2">
                {order && (
                  <button onClick={payAndPublish} className="rounded-[8px] bg-[var(--is-color-terracotta-600)] px-4 py-2.5 text-sm font-medium text-[var(--is-color-paper-50)]">
                    Try again
                  </button>
                )}
                <Link href="/dashboard" className="text-sm underline">Go to dashboard</Link>
              </div>
            </div>
          )}

          {phase === "success" && slug && (
            <div className="mt-6 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#e3f2e9] text-2xl text-[var(--is-color-semantic-success)]">✓</div>
              <h1 className="font-display mt-4 text-2xl">Your invitation is live</h1>
              <p className="mt-2 break-all rounded-[8px] bg-[var(--is-color-paper-100)] p-3 font-mono text-xs">
                {typeof window !== "undefined" ? `${window.location.origin}/i/${slug}` : `/i/${slug}`}
              </p>
              <div className="mt-4 flex flex-col gap-2">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`You're invited! ${invitation?.title ?? ""} — view the invitation: ${window.location.origin}/i/${slug}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-11 rounded-[8px] bg-[var(--is-color-leaf-700)] px-4 py-2.5 text-sm font-medium text-white"
                >
                  Share on WhatsApp
                </a>
                <Link href={`/i/${slug}`} className="min-h-11 rounded-[8px] border border-[var(--is-color-ink-800)]/25 px-4 py-2.5 text-sm font-medium">
                  View invitation
                </Link>
                {invoiceRef && (
                  <Link href="/dashboard/orders" className="text-sm underline">
                    Download test invoice ({invoiceRef})
                  </Link>
                )}
                <Link href="/dashboard" className="text-sm underline">Go to dashboard</Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense>
      <CheckoutInner />
    </Suspense>
  );
}
