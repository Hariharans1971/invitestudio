import Link from "next/link";
import { AnimatedHeader } from "@/components/marketing/AnimatedHeader";
import { SiteFooter } from "@/components/marketing/SiteFooter";

export default function SupportPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <AnimatedHeader />

      <main id="main-content" className="mx-auto w-full max-w-2xl flex-1 px-5 py-14 sm:py-20">
        <p className="eyebrow">Support</p>
        <h1 className="font-display mt-3 text-4xl tracking-tight">We’re here to help</h1>
        <p className="mt-3 text-[var(--is-color-ink-700)]">
          Something not working? Write to us and include your invitation link or order reference.
        </p>
        <div className="mt-8 rounded-[16px] border border-[var(--is-color-ink-800)]/12 bg-[var(--is-color-paper-0)] p-6 shadow-[0_6px_22px_rgba(20,16,12,0.04)]">
          <p className="eyebrow">Email</p>
          <p className="font-display mt-1 text-2xl text-[var(--is-color-maroon-800)]">
            support@invitestudio.invalid
          </p>
          <p className="mt-4 text-sm leading-relaxed text-[var(--is-color-ink-700)]">
            Typical response: within two working days. For event-day emergencies, put
            &ldquo;EVENT DAY&rdquo; in the subject line.
          </p>
        </div>
        <div className="mt-8 space-y-3 rounded-[14px] bg-[var(--is-color-paper-100)] p-5 text-sm text-[var(--is-color-ink-700)]">
          <p>· Guests having trouble opening an invitation? Ask them to refresh, or check whether the host set a password.</p>
          <p>· Payment marked successful but nothing published? Open your <Link href="/dashboard" className="underline">dashboard</Link> — there is a &ldquo;Finish publishing&rdquo; action. It never requires a second payment.</p>
          <p>· Need to report an invitation? Every guest page has a report link at the bottom.</p>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
