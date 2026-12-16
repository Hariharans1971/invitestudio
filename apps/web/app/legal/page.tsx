import Link from "next/link";

export default function LegalPage() {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-[var(--is-color-ink-800)]/10 bg-[var(--is-color-paper-50)]/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-5">
          <Link href="/" className="font-display text-xl">Invite<span className="text-[var(--is-color-ink-600)]">Studio</span></Link>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-5 py-14">
        <h1 className="font-display text-4xl tracking-tight" id="privacy">Privacy</h1>
        <div className="mt-6 space-y-4 text-sm leading-relaxed text-[var(--is-color-ink-700)]">
          <p>
            <strong>What we collect.</strong> Hosts: email address (for sign-in), invitation
            content, uploaded photographs, order records. Guests: the name(s) and attendance
            details they choose to submit, plus an optional message. No guest accounts exist.
          </p>
          <p>
            <strong>What we never collect.</strong> Card numbers, CVVs or UPI PINs — payments
            are handled entirely by the payment provider. No advertising trackers run on guest
            invitation pages.
          </p>
          <p>
            <strong>Retention.</strong> Identifiable guest RSVP information is deleted 90 days
            after the final event of an invitation, or earlier on request. Aggregated counts
            (for the host&rsquo;s records) may be retained. Host data is deleted on account
            deletion requests.
          </p>
          <p>
            <strong>Sharing.</strong> Guest responses are shared with the invitation&rsquo;s
            host only. We do not sell personal data.
          </p>
          <p>
            <strong>Test mode notice.</strong> This build processes no real payments; all
            transactions are Razorpay test-mode simulations and invoices are test documents.
          </p>
        </div>

        <h2 className="font-display mt-12 text-3xl tracking-tight" id="terms">Terms (summary)</h2>
        <div className="mt-6 space-y-4 text-sm leading-relaxed text-[var(--is-color-ink-700)]">
          <p>
            InviteStudio provides digital invitation publishing and RSVP collection. One
            purchase publishes one invitation for 12 months (or 60 days after the final
            event, whichever is later).
          </p>
          <p>
            You are responsible for the accuracy of invitation content. Automated health
            checks assist but cannot guarantee correctness.
          </p>
          <p>
            We may unpublish content that violates law or platform rules, after review where
            possible. Refund and statutory terms will be finalised before commercial launch;
            this build operates in test mode only.
          </p>
        </div>
      </main>
    </div>
  );
}
