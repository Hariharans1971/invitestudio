import Link from "next/link";
import { AnimatedHeader } from "@/components/marketing/AnimatedHeader";
import { SiteFooter } from "@/components/marketing/SiteFooter";

const faqs = [
  ["Do my guests need an app or account?", "No. Guests open the link in any browser and respond in a few taps. No downloads, no sign-ups, no passwords (unless your host set an invitation password)."],
  ["Can the invitation be in Tamil and English together?", "Yes. Choose English, Tamil, or both. Guests see the language they pick, and you never send two versions."],
  ["What happens if a venue or time changes after sending?", "Edit the invitation — the link never changes. Everyone who has the link sees the updated details."],
  ["How does family RSVP work?", "One response can cover the whole family: the representative's name, total attendees, and how many are coming to each ceremony. The host gets exact per-ceremony headcounts."],
  ["Can I change the design after publishing?", "Yes — within the same occasion category, switching designs is free and keeps all your content. A different category means a new invitation."],
  ["What does the health check do?", "It deterministically checks for missing names, dates, venues, map links, impossible times, overlapping ceremonies, text overflow (including Tamil), low contrast and oversized photos. It cannot verify spelling or ritual order — please re-read those yourself."],
  ["How long does the invitation stay live?", "12 months from publishing, or 60 days after your final event — whichever is later."],
  ["Is this a real payment?", "Not in this build. Payments run in Razorpay TEST MODE and invoices are marked as test documents. No real money moves."],
  ["What happens to guest data?", "Only names, counts, attendance and optional wishes are collected. Data is deleted 90 days after the final event, or earlier on request. No trackers on guest pages."],
  ["Can I print it?", "Not in the MVP. InviteStudio is a living digital invitation — the link is the invitation."],
];

export default function FaqPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <AnimatedHeader />

      <main id="main-content" className="mx-auto w-full max-w-3xl flex-1 px-5 py-14 sm:py-20">
        <p className="eyebrow">Frequently asked</p>
        <h1 className="font-display mt-3 text-4xl tracking-tight sm:text-5xl">Questions, answered</h1>
        <p className="mt-3 text-sm text-[var(--is-color-ink-700)] sm:text-base">
          Everything about bilingual cards, family RSVPs, and publishing.
        </p>

        <div className="mt-10 space-y-3">
          {faqs.map(([q, a]) => (
            <details
              key={q}
              open
              className="group rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-[var(--is-color-paper-0)] p-5 shadow-[0_3px_14px_rgba(20,16,12,0.03)]"
            >
              <summary className="font-display flex cursor-pointer list-none items-center justify-between gap-4 text-lg text-[var(--is-color-ink-950)]">
                <span>{q}</span>
                <span className="text-sm text-[var(--is-color-terracotta-600)] transition-transform group-open:rotate-45" aria-hidden="true">
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-[var(--is-color-ink-700)]">{a}</p>
            </details>
          ))}
        </div>

        <div className="mt-12 text-center">
          <p className="text-sm text-[var(--is-color-ink-600)]">
            Still wondering about something?{" "}
            <Link href="/support" className="font-medium text-[var(--is-color-terracotta-600)] underline underline-offset-4">
              Reach out to support →
            </Link>
          </p>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
