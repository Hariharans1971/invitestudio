"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { WaxSeal } from "@/components/card/CardOrnament";

interface PublishSuccessCardProps {
  invitationId: string;
  title: string;
  slug: string;
  invoiceId?: string | null;
  invoiceRef?: string | null;
  orderRef?: string | null;
}

/**
 * Post-publish confirmation & sharing hub (Phase 5):
 * confirmation, live URL, Copy Link, Open Invitation, WhatsApp Share, QR download,
 * Invoice download, Edit Invitation, Manage Guests, View RSVP Responses, Return to Dashboard.
 */
export function PublishSuccessCard({
  invitationId,
  title,
  slug,
  invoiceId,
  invoiceRef,
  orderRef,
}: PublishSuccessCardProps) {
  const [origin, setOrigin] = useState("");
  const [copied, setCopied] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const publicPath = `/i/${slug}`;
  const publicUrl = origin ? `${origin}${publicPath}` : publicPath;

  useEffect(() => {
    if (!origin) return;
    let cancelled = false;
    QRCode.toDataURL(publicUrl, {
      width: 320,
      margin: 2,
      color: { dark: "#1f1a14", light: "#fdfbf6" },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl(null);
      });
    return () => {
      cancelled = true;
    };
  }, [origin, publicUrl]);

  async function copyLink() {
    try {
      await navigator.clipboard?.writeText(publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* clipboard fallback handled by selectable URL */
    }
  }

  return (
    <div className="mt-4 text-center">
      <div className="flex justify-center">
        <WaxSeal label="✓" bg="var(--is-color-semantic-success)" fg="#fdfbf6" size="lg" />
      </div>
      <p className="eyebrow mt-4">Published &amp; active</p>
      <h1 className="font-display mt-1 text-2xl">Your invitation is live</h1>
      <p className="mt-1 text-xs text-[var(--is-color-ink-600)]">
        Share this link with guests. Edits you make later keep the exact same URL.
      </p>

      <p className="mt-4 break-all rounded-[8px] border border-[var(--is-color-ink-800)]/12 bg-[var(--is-color-paper-100)] p-3 font-mono text-xs select-all">
        {publicUrl}
      </p>

      {qrDataUrl && (
        <div className="mt-4 flex flex-col items-center">
          <img
            src={qrDataUrl}
            alt={`QR code for ${title || "invitation"}`}
            className="h-32 w-32 rounded-[10px] border border-[var(--is-color-ink-800)]/15 bg-white p-1.5"
          />
        </div>
      )}

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={copyLink}
          className="min-h-10 rounded-[8px] border border-[var(--is-color-ink-800)]/25 bg-white px-4 py-2 text-sm font-medium hover:bg-[var(--is-color-paper-100)]"
        >
          {copied ? "✓ Link copied" : "Copy link"}
        </button>
        <Link
          href={publicPath}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-10 items-center justify-center rounded-[8px] border border-[var(--is-color-ink-800)]/25 bg-white px-4 py-2 text-sm font-medium hover:bg-[var(--is-color-paper-100)]"
        >
          Open invitation ↗
        </Link>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(`You're invited! ${title} — view the invitation: ${publicUrl}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-10 items-center justify-center rounded-[8px] bg-[var(--is-color-leaf-700)] px-4 py-2 text-sm font-medium text-white"
        >
          Share via WhatsApp
        </a>
        {qrDataUrl && (
          <a
            href={qrDataUrl}
            download={`invitestudio-qr-${slug}.png`}
            className="flex min-h-10 items-center justify-center rounded-[8px] border border-[var(--is-color-ink-800)]/25 bg-white px-4 py-2 text-sm font-medium hover:bg-[var(--is-color-paper-100)]"
          >
            Download QR code
          </a>
        )}
      </div>

      <div className="mt-5 rounded-[12px] border border-[var(--is-color-gold-500)]/45 bg-[var(--is-color-paper-50)] p-4 text-left">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-[var(--is-color-maroon-800)] uppercase">
              Test payment receipt
            </p>
            <p className="mt-0.5 text-xs text-[var(--is-color-ink-700)]">
              {invoiceRef ? `Invoice ${invoiceRef}` : "Test Invoice PDF"}
              {orderRef ? ` · Order ${orderRef}` : ""}
            </p>
          </div>
          <span className="rounded-full bg-[#f7edd6] px-2.5 py-0.5 text-[10px] font-medium text-[var(--is-color-semantic-warning)]">
            TEST DOCUMENT
          </span>
        </div>
        {invoiceId ? (
          <a
            href={`/api/invoices/${invoiceId}/download`}
            className="mt-3 flex min-h-10 w-full items-center justify-center gap-2 rounded-[8px] bg-[var(--is-color-maroon-800)] px-4 py-2 text-sm font-medium text-[var(--is-color-paper-50)] hover:bg-[var(--is-color-maroon-700)]"
          >
            Download test invoice PDF {invoiceRef ? `(${invoiceRef})` : ""} ↓
          </a>
        ) : (
          <Link
            href="/dashboard/orders"
            className="mt-3 flex min-h-10 w-full items-center justify-center rounded-[8px] border border-[var(--is-color-ink-800)]/20 bg-white px-4 py-2 text-sm font-medium hover:bg-[var(--is-color-paper-100)]"
          >
            View &amp; download invoice in Orders →
          </Link>
        )}
      </div>

      <div className="mt-6 grid grid-cols-2 gap-2 border-t border-[var(--is-color-ink-800)]/10 pt-4 text-xs">
        <Link
          href={`/create?invitation=${invitationId}`}
          className="rounded-[8px] bg-[var(--is-color-paper-100)] px-3 py-2 font-medium hover:bg-[var(--is-color-paper-200)]"
        >
          Edit invitation
        </Link>
        <Link
          href="/dashboard/guests"
          className="rounded-[8px] bg-[var(--is-color-paper-100)] px-3 py-2 font-medium hover:bg-[var(--is-color-paper-200)]"
        >
          Manage guests
        </Link>
        <Link
          href={`/dashboard/invitations/${invitationId}`}
          className="rounded-[8px] bg-[var(--is-color-paper-100)] px-3 py-2 font-medium hover:bg-[var(--is-color-paper-200)]"
        >
          View RSVP responses
        </Link>
        <Link
          href="/dashboard"
          className="rounded-[8px] bg-[var(--is-color-ink-900)] px-3 py-2 font-medium text-[var(--is-color-paper-50)]"
        >
          Return to dashboard
        </Link>
      </div>
    </div>
  );
}
