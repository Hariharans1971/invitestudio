import Link from "next/link";
import { AnimatedHeader } from "@/components/marketing/AnimatedHeader";
import { SiteFooter } from "@/components/marketing/SiteFooter";

export default function SupportPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <AnimatedHeader />

      <main id="main-content" className="mx-auto w-full max-w-[960px] flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <p className="eyebrow">Support</p>
        <h1 className="font-display mt-2 text-4xl font-bold tracking-tight text-[var(--is-color-ink-950)]">
          We’re here to help
        </h1>
        <p className="mt-2 text-base text-[var(--is-color-ink-700)]">
          Something not working? Write to us and include your invitation link or order reference.
        </p>
        <div className="mt-6 rounded-[16px] border border-[var(--is-color-paper-200)] bg-[var(--is-color-paper-0)] p-6 shadow-sm">
          <p className="eyebrow">Email</p>
          <p className="font-display mt-1 text-2xl font-bold text-[var(--is-color-terracotta-600)]">
            support@invitestudio.com
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[var(--is-color-ink-700)]">
            Typical response: within two working days. For event-day emergencies, put
            &ldquo;EVENT DAY&rdquo; in the subject line.
          </p>
        </div>
        <div className="mt-6 space-y-3 rounded-[14px] border border-[var(--is-color-paper-200)] bg-[var(--is-color-paper-100)] p-5 text-sm text-[var(--is-color-ink-800)]">
          <p>· Guests having trouble opening an invitation? Ask them to refresh, or check whether a password was set.</p>
          <p>· Payment marked successful but nothing published? Open your <Link href="/dashboard" className="font-semibold text-[var(--is-color-terracotta-600)] underline">dashboard</Link> — there is a &ldquo;Finish publishing&rdquo; action that never requires a second payment.</p>
          <p>· Need to report an invitation? Every guest page has a report link at the bottom.</p>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
