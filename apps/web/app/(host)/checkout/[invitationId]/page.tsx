"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { api, type InvitationSummary, type OrderInfo } from "@/lib/api";
import { PublishSuccessCard } from "@/components/publishing/PublishSuccessCard";
import { useAuth } from "@/providers/AuthProvider";

type Phase =
  | "loading"
  | "summary"
  | "paying"
  | "verifying"
  | "publishing"
  | "paid_unpublished"
  | "success"
  | "failed"
  | "error";

/** Server-issued checkout parameters. The key secret never reaches the browser. */
type CheckoutInfo = {
  provider_order_id: string;
  key_id: string;
  amount_paise: number;
  currency: string;
};

type RazorpayHandlerResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on?: (event: string, callback: (response: { error?: { description?: string } }) => void) => void;
    };
  }
}

/** Load Razorpay checkout.js once (Standard Checkout, documented CDN URL). */
function loadCheckoutScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") return reject(new Error("no window"));
    if (window.Razorpay) return resolve();
    const src = "https://checkout.razorpay.com/v1/checkout.js";
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${src}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("checkout.js failed to load")));
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("checkout.js failed to load"));
    document.head.appendChild(script);
  });
}

function CheckoutInner() {
  const params = useParams<{ invitationId: string }>();
  const router = useRouter();
  const invitationId = params.invitationId;

  const [phase, setPhase] = useState<Phase>("loading");
  const [invitation, setInvitation] = useState<InvitationSummary | null>(null);
  const [order, setOrder] = useState<OrderInfo | null>(null);
  const [checkoutInfo, setCheckoutInfo] = useState<CheckoutInfo | null>(null);
  const [invoiceId, setInvoiceId] = useState<string | null>(null);
  const [invoiceRef, setInvoiceRef] = useState<string | null>(null);
  const [slug, setSlug] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const openingRef = useRef(false);

  const { status, user } = useAuth();

  // Load invitation + create (or resume) order, or recover paid-unpublished/published state
  useEffect(() => {
    if (status !== "authenticated") return;
    let cancelled = false;
    (async () => {
      try {
        const [{ invitation: inv }, details] = await Promise.all([
          api.getInvitation(invitationId),
          api.invitationDetails(invitationId),
        ]);
        if (cancelled) return;
        setInvitation(inv);

        const invDoc = details.invoices?.[0];
        if (invDoc) {
          setInvoiceId(invDoc.id);
          setInvoiceRef(invDoc.reference);
        }

        if (inv.status === "published" && inv.slug) {
          setSlug(inv.slug);
          setPhase("success");
          return;
        }
        if (details.entitlementActive) {
          setPhase("paid_unpublished");
          return;
        }

        const res = await api.createOrder(invitationId);
        if (cancelled) return;
        setOrder(res.order);
        setCheckoutInfo((res.checkout as unknown as CheckoutInfo) ?? null);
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
  }, [invitationId, status]);

  const publishAfterPayment = useCallback(async () => {
    setPhase("publishing");
    const { invitation: published } = await api.publish(invitationId);
    setSlug(published.slug);
    setPhase("success");
    router.refresh();
  }, [invitationId, router]);

  /** Poll server-side reconciliation until captured (webhook may lag the handler). */
  const pollUntilVerified = useCallback(async (): Promise<boolean> => {
    if (!order) return false;
    for (let i = 0; i < 5; i++) {
      const res = await api.verifyPayment(order.id);
      if (res.status === "paid") {
        if (res.invoice?.id) setInvoiceId(res.invoice.id);
        if (res.invoice?.reference) setInvoiceRef(res.invoice.reference);
        return true;
      }
      await new Promise((r) => setTimeout(r, 600));
    }
    return false;
  }, [order]);

  /** Razorpay handler callback: server verifies HMAC signature, then settles. */
  const handleRazorpayResponse = useCallback(
    async (resp: RazorpayHandlerResponse) => {
      if (!order) return;
      setPhase("verifying");
      try {
        const res = await api.confirmPayment({
          order_id: order.id,
          razorpay_order_id: resp.razorpay_order_id,
          razorpay_payment_id: resp.razorpay_payment_id,
          razorpay_signature: resp.razorpay_signature,
        });
        if (res.status === "paid") {
          if (res.invoice?.id) setInvoiceId(res.invoice.id);
          if (res.invoice?.reference) setInvoiceRef(res.invoice.reference);
          await publishAfterPayment();
          return;
        }
        if (res.status === "pending") {
          const verified = await pollUntilVerified();
          if (verified) {
            await publishAfterPayment();
            return;
          }
        }
        setPhase("failed");
        setError("Payment was not captured. No charge was settled — you can try again.");
      } catch (err) {
        setPhase("failed");
        setError(err instanceof Error ? err.message : "Payment verification failed");
      } finally {
        openingRef.current = false;
      }
    },
    [order, publishAfterPayment, pollUntilVerified],
  );

  /** Open Razorpay Standard Checkout with the server-created order. */
  const openRazorpayCheckout = useCallback(async () => {
    if (!order || !checkoutInfo || openingRef.current) return;
    openingRef.current = true;
    setPhase("paying");
    setError(null);
    try {
      await loadCheckoutScript();
      if (!window.Razorpay) throw new Error("checkout.js did not initialise");
      const rzp = new window.Razorpay({
        key: checkoutInfo.key_id,
        amount: checkoutInfo.amount_paise,
        currency: checkoutInfo.currency,
        order_id: checkoutInfo.provider_order_id,
        name: "InviteStudio",
        description: invitation?.title ? `Invitation publishing — ${invitation.title}` : "Invitation publishing",
        prefill: user ? { email: user.email, name: user.name || undefined } : undefined,
        theme: { color: "#b4451f" },
        handler: (resp: RazorpayHandlerResponse) => {
          void handleRazorpayResponse(resp);
        },
        modal: {
          ondismiss: () => {
            openingRef.current = false;
            setPhase("summary");
            setNotice("Checkout closed before payment. Your draft is safe — you can try again.");
          },
        },
      });
      rzp.on?.("payment.failed", (response) => {
        openingRef.current = false;
        setPhase("failed");
        setError(
          response?.error?.description
            ? `Payment failed: ${response.error.description}`
            : "Payment failed. You can try again.",
        );
      });
      rzp.open();
    } catch (err) {
      openingRef.current = false;
      setPhase("failed");
      setError(err instanceof Error ? err.message : "Could not open checkout");
    }
  }, [order, checkoutInfo, invitation, user, handleRazorpayResponse]);

  const payAndPublish = useCallback(async () => {
    if (!order) return;
    setError(null);
    setNotice(null);
    // Mock provider (automated tests / credential-free dev): simulate + reconcile.
    const isMock = !checkoutInfo || checkoutInfo.key_id === "mock_test_key";
    if (isMock) {
      setPhase("paying");
      try {
        await api.mockPay(order.id, "success");
        setPhase("verifying");
        const verified = await pollUntilVerified();
        if (!verified) {
          setPhase("failed");
          setError("Payment could not be confirmed yet. Your draft is safe — check your dashboard in a moment.");
          return;
        }
        await publishAfterPayment();
      } catch (err) {
        setPhase("failed");
        setError(err instanceof Error ? err.message : "Something went wrong");
      }
      return;
    }
    await openRazorpayCheckout();
  }, [order, checkoutInfo, pollUntilVerified, publishAfterPayment, openRazorpayCheckout]);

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

        <div className="checkout-paper mt-6 rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-6">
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

              <div className="mt-4 rounded-[10px] border border-[var(--is-color-ink-800)]/12 bg-[var(--is-color-paper-50)] p-3 text-left text-xs text-[var(--is-color-ink-700)]">
                <p className="font-semibold text-[var(--is-color-ink-900)]">Included immediately after payment:</p>
                <ul className="mt-1.5 space-y-1">
                  <li>✓ Permanent living invitation link + QR pass</li>
                  <li>✓ Downloadable Test Invoice PDF (marked TEST DOCUMENT)</li>
                </ul>
                {checkoutInfo && checkoutInfo.key_id !== "mock_test_key" && (
                  <div className="mt-2.5 border-t border-[var(--is-color-ink-800)]/10 pt-2">
                    <p className="font-semibold text-[var(--is-color-maroon-800)]">Razorpay Test Mode payment options:</p>
                    <p className="mt-1">
                      • <strong>UPI:</strong> <code className="rounded bg-white px-1 py-0.5">success@razorpay</code>
                    </p>
                    <p>
                      • <strong>Netbanking:</strong> Pick any bank → click <strong>Success</strong>
                    </p>
                    <p>
                      • <strong>Domestic Card:</strong> <code className="rounded bg-white px-1 py-0.5">4100 2800 0000 1007</code> · OTP <code className="rounded bg-white px-1 py-0.5">123456</code>
                    </p>
                  </div>
                )}
              </div>

              {notice && (
                <p role="status" className="mt-3 rounded-[8px] bg-[#f7edd6] px-3 py-2 text-center text-xs text-[var(--is-color-semantic-warning)]">
                  {notice}
                </p>
              )}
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

          {phase === "paid_unpublished" && (
            <div className="mt-6 text-center">
              <h1 className="font-display text-2xl">Payment already verified</h1>
              <p className="mt-2 text-sm text-[var(--is-color-ink-700)]">
                Your purchase is active for this invitation. Publishing requires no second payment.
              </p>
              <button
                type="button"
                onClick={finishPublishing}
                className="mt-5 min-h-11 w-full rounded-[8px] bg-[var(--is-color-terracotta-600)] px-4 py-2.5 text-sm font-medium text-white"
              >
                Finish publishing
              </button>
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
            <PublishSuccessCard
              invitationId={invitationId}
              title={invitation?.title ?? ""}
              slug={slug}
              invoiceId={invoiceId}
              invoiceRef={invoiceRef}
              orderRef={order?.reference}
            />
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
