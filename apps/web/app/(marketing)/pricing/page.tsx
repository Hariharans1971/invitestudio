import Link from "next/link";
import { AnimatedHeader } from "@/components/marketing/AnimatedHeader";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { GetStartedLink } from "@/components/marketing/GetStartedLink";

export default function PricingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <AnimatedHeader />

      <main id="main-content" className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <p className="eyebrow">Simple pricing</p>
        <h1 className="font-display mt-2 text-4xl font-bold tracking-tight text-[var(--is-color-ink-950)] sm:text-5xl">
          Free to design &amp; download. ₹99 to publish live.
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-[var(--is-color-ink-700)]">
          No subscriptions, no per-guest fees, no hidden watermarks. Export PNG/PDF cards free — or
          pay ₹99 once when you want an interactive RSVP link.
        </p>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="flex flex-col justify-between rounded-[16px] border border-[var(--is-color-paper-200)] bg-[var(--is-color-paper-0)] p-7 shadow-sm">
            <div>
              <p className="eyebrow">Design &amp; image export</p>
              <p className="font-display mt-2 text-4xl font-bold text-[var(--is-color-ink-950)]">Free forever</p>
              <p className="mt-1.5 text-sm text-[var(--is-color-ink-600)]">
                Customize directly on the card and export images without logging in.
              </p>
              <ul className="mt-6 space-y-3 text-sm text-[var(--is-color-ink-800)]">
                {[
                  "Edit text directly on any showcase template",
                  "Download crisp PNG, JPG, and print PDF files free",
                  "Live mobile and desktop card preview",
                  "Single-language or bilingual Tamil + English option",
                  "Automated invitation health check",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="font-bold text-[var(--is-color-terracotta-600)]">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <Link
              href="/studio"
              className="mt-8 inline-flex items-center justify-center rounded-[10px] border border-[var(--is-color-paper-300)] bg-[var(--is-color-paper-50)] px-6 py-3 text-sm font-semibold text-[var(--is-color-ink-950)] transition-colors hover:bg-[var(--is-color-paper-100)]"
            >
              Open free studio →
            </Link>
          </div>

          <div className="flex flex-col justify-between rounded-[16px] border-2 border-[var(--is-color-terracotta-600)] bg-[var(--is-color-paper-0)] p-7 shadow-md">
            <div>
              <p className="eyebrow">Interactive living invitation</p>
              <div className="mt-2 flex items-baseline gap-2">
                <p className="font-display text-5xl font-bold text-[var(--is-color-terracotta-600)]">₹99</p>
                <span className="text-sm font-medium text-[var(--is-color-ink-600)]">one-time per invitation</span>
              </div>
              <ul className="mt-6 space-y-3 text-sm text-[var(--is-color-ink-800)]">
                {[
                  "Live for 12 months from publishing (or 60 days after your event — whichever is later)",
                  "Unlimited guests can view, get Maps directions, and save .ics calendar events",
                  "Built-in Family RSVP with per-event headcounts & CSV export",
                  "Edit timings or venues after publishing — the shared link stays identical",
                  "Switch designs within the same occasion for free",
                  "Instant QR code + Test PDF invoice on checkout",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="font-bold text-[var(--is-color-semantic-success)]" aria-hidden="true">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <GetStartedLink className="atelier-button mt-8 w-full">
              Sign in &amp; publish live →
            </GetStartedLink>
          </div>
        </div>

        <div className="mt-8 grid gap-4 rounded-[14px] border border-[var(--is-color-paper-200)] bg-[var(--is-color-paper-0)] p-6 sm:grid-cols-3">
          <div>
            <p className="eyebrow">Receipt &amp; Invoice</p>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--is-color-ink-700)]">
              Every ₹99 test payment generates a downloadable <code className="rounded bg-[var(--is-color-paper-100)] px-1">TI-XXXX</code> PDF test invoice.
            </p>
          </div>
          <div>
            <p className="eyebrow">Living Link + QR</p>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--is-color-ink-700)]">
              Receive your shareable <code className="rounded bg-[var(--is-color-paper-100)] px-1">/i/slug</code> link and printable QR PNG immediately.
            </p>
          </div>
          <div>
            <p className="eyebrow">Zero Double Charge</p>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--is-color-ink-700)]">
              Paid-unpublished drafts recover cleanly without ever asking for a second payment.
            </p>
          </div>
        </div>

        <p className="mt-6 rounded-[12px] border border-[var(--is-color-paper-200)] bg-[var(--is-color-paper-100)] p-4 text-sm leading-relaxed text-[var(--is-color-ink-700)]">
          Note: this build runs Razorpay in TEST MODE. No real payments are processed and invoices
          are clearly marked as test documents.
        </p>
      </main>

      <SiteFooter />
    </div>
  );
}
