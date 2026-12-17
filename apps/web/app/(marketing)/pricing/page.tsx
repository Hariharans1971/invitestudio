import { AnimatedHeader } from "@/components/marketing/AnimatedHeader";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { GetStartedLink } from "@/components/marketing/GetStartedLink";
import { CardCorners } from "@/components/card/CardOrnament";

export default function PricingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <AnimatedHeader />

      <main id="main-content" className="mx-auto w-full max-w-4xl flex-1 px-5 py-14 sm:py-20">
        <p className="eyebrow">Simple pricing</p>
        <h1 className="font-display mt-3 text-4xl tracking-tight sm:text-5xl">
          One price. One link. One year.
        </h1>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-[var(--is-color-ink-700)]">
          No subscriptions, no per-guest fees, no surprises. Pay once when you are ready to publish.
        </p>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <div className="relative flex flex-col justify-between rounded-[16px] border border-[var(--is-color-ink-800)]/14 bg-[var(--is-color-paper-0)] p-8 shadow-[0_8px_24px_rgba(20,16,12,0.05)]">
            <div>
              <p className="eyebrow">Studio &amp; preview</p>
              <p className="font-display mt-3 text-4xl">Always free</p>
              <p className="mt-1.5 text-sm text-[var(--is-color-ink-600)]">
                Customise as long as you like before publishing.
              </p>
              <ul className="mt-6 space-y-3 text-sm text-[var(--is-color-ink-700)]">
                {[
                  "Browsing every occasion template",
                  "Customising names, ceremonies & venues",
                  "Live mobile, desktop & sealed envelope preview",
                  "Automated invitation health check",
                  "Creating and duplicating drafts",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="text-[var(--is-color-maroon-800)]">·</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <GetStartedLink
              className="mt-8 inline-flex items-center justify-center rounded-[10px] border border-[var(--is-color-ink-800)]/20 px-6 py-3 text-sm font-medium text-[var(--is-color-ink-900)] transition-colors hover:bg-[var(--is-color-paper-100)]"
            >
              Get started — free
            </GetStartedLink>
          </div>

          <div className="story-paper relative flex flex-col justify-between p-8">
            <CardCorners layout="ceremonial" color="var(--is-color-gold-500)" />
            <div>
              <p className="eyebrow">Live invitation</p>
              <div className="mt-3 flex items-baseline gap-2">
                <p className="font-display text-5xl text-[var(--is-color-maroon-800)]">₹99</p>
                <span className="text-sm text-[var(--is-color-ink-600)]">one-time per invitation</span>
              </div>
              <ul className="mt-6 space-y-3 text-sm text-[var(--is-color-ink-800)]">
                {[
                  "Live for 12 months from publishing (or 60 days after your event — whichever is later)",
                  "Unlimited guests can view and respond",
                  "Family RSVP with per-ceremony headcounts",
                  "Edit details after publishing — the link never changes",
                  "Switch designs within the same occasion — free",
                  "Tamil and English bilingual card",
                  "Test-mode PDF invoice with every purchase",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="text-[var(--is-color-semantic-success)]" aria-hidden="true">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <GetStartedLink className="atelier-button mt-8 w-full">
              Get started <span aria-hidden="true">↗</span>
            </GetStartedLink>
          </div>
        </div>

        <div className="mt-8 grid gap-4 rounded-[14px] border border-[var(--is-color-gold-500)]/45 bg-[var(--is-color-paper-0)] p-5 sm:grid-cols-3">
          <div>
            <p className="eyebrow">Receipt &amp; Invoice</p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--is-color-ink-700)]">
              Every ₹99 test payment generates a unique <code className="rounded bg-[var(--is-color-paper-100)] px-1">TI-XXXX</code> PDF test invoice.
            </p>
          </div>
          <div>
            <p className="eyebrow">Living Link + QR</p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--is-color-ink-700)]">
              Receive your shareable <code className="rounded bg-[var(--is-color-paper-100)] px-1">/i/slug</code> link and printable QR PNG immediately.
            </p>
          </div>
          <div>
            <p className="eyebrow">Zero Double Charge</p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--is-color-ink-700)]">
              Paid-unpublished drafts recover cleanly without ever asking for a second payment.
            </p>
          </div>
        </div>

        <p className="mt-6 rounded-[12px] border border-[var(--is-color-ink-800)]/10 bg-[var(--is-color-paper-100)] p-4 text-xs leading-relaxed text-[var(--is-color-ink-600)]">
          Note: this build runs Razorpay in TEST MODE. No real payments are processed and invoices
          are clearly marked as test documents. Commercial pricing is unvalidated and may change
          before launch.
        </p>
      </main>

      <SiteFooter />
    </div>
  );
}
