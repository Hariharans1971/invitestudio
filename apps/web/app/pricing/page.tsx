import Link from "next/link";

export default function PricingPage() {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-[var(--is-color-ink-800)]/10 bg-[var(--is-color-paper-50)]/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-5">
          <Link href="/" className="font-display text-xl">Invite<span className="text-[var(--is-color-terracotta-600)]">Studio</span></Link>
          <Link href="/create" className="rounded-[8px] bg-[var(--is-color-terracotta-600)] px-4 py-2 text-sm font-medium text-[var(--is-color-paper-50)]">
            Create invitation
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-5 py-14">
        <h1 className="font-display text-4xl tracking-tight">One price. One link. One year.</h1>
        <p className="mt-3 text-[var(--is-color-ink-700)]">
          No subscriptions, no per-guest fees, no surprises. You pay once per published invitation.
        </p>

        <div className="mt-10 rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-8">
          <p className="font-display text-5xl">₹99</p>
          <p className="mt-1 text-sm text-[var(--is-color-ink-600)]">per published invitation · one-time</p>
          <ul className="mt-6 space-y-3 text-sm">
            {[
              "Live for 12 months from publishing (or 60 days after your event — whichever is later)",
              "Unlimited guests can view and respond",
              "Family RSVP with per-ceremony headcounts",
              "Edit details after publishing — the link never changes",
              "Switch designs within the same occasion — free",
              "Tamil and English content",
              "Test-mode PDF invoice with every purchase",
            ].map((item) => (
              <li key={item} className="flex gap-3">
                <span className="text-[var(--is-color-semantic-success)]">✓</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <h2 className="font-display mt-12 text-2xl">Always free</h2>
        <ul className="mt-4 space-y-2 text-sm text-[var(--is-color-ink-700)]">
          <li>· Browsing every template</li>
          <li>· Customising your invitation in the editor</li>
          <li>· Live mobile and desktop previews</li>
          <li>· The invitation health check</li>
          <li>· Creating and duplicating drafts</li>
        </ul>

        <p className="mt-10 rounded-[10px] bg-[var(--is-color-paper-100)] p-4 text-xs leading-relaxed text-[var(--is-color-ink-600)]">
          Note: this build runs Razorpay in TEST MODE. No real payments are processed and
          invoices are clearly marked as test documents. Commercial pricing is unvalidated
          and may change before launch.
        </p>

        <div className="mt-10 text-center">
          <Link href="/create" className="inline-block rounded-[8px] bg-[var(--is-color-ink-900)] px-8 py-3 font-medium text-[var(--is-color-paper-50)]">
            Start creating — free
          </Link>
        </div>
      </main>
    </div>
  );
}
