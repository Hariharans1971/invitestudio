import Link from "next/link";

export default function SupportPage() {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-[var(--is-color-ink-800)]/10 bg-[var(--is-color-paper-50)]/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-5">
          <Link href="/" className="font-display text-xl">Invite<span className="text-[var(--is-color-terracotta-600)]">Studio</span></Link>
          <Link href="/faq" className="text-sm underline-offset-4 hover:underline">FAQ</Link>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-5 py-14">
        <h1 className="font-display text-4xl tracking-tight">Support</h1>
        <p className="mt-3 text-[var(--is-color-ink-700)]">
          Something not working? Write to us and include your invitation link or order reference.
        </p>
        <div className="mt-8 rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-6">
          <p className="text-sm text-[var(--is-color-ink-600)]">Email</p>
          <p className="font-display text-xl">support@invitestudio.invalid</p>
          <p className="mt-4 text-sm text-[var(--is-color-ink-700)]">
            Typical response: within two working days. For event-day emergencies, put
            &ldquo;EVENT DAY&rdquo; in the subject line.
          </p>
        </div>
        <div className="mt-8 space-y-3 text-sm text-[var(--is-color-ink-700)]">
          <p>· Guests having trouble opening an invitation? Ask them to refresh, or check whether the host set a password.</p>
          <p>· Payment marked successful but nothing published? Open your dashboard — there is a &ldquo;Finish publishing&rdquo; action. It never requires a second payment.</p>
          <p>· Need to report an invitation? Every guest page has a report link at the bottom.</p>
        </div>
      </main>
    </div>
  );
}
