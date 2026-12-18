import Link from "next/link";
import { AnimatedHeader } from "@/components/marketing/AnimatedHeader";
import { SiteFooter } from "@/components/marketing/SiteFooter";

const faqs = [
  ["Can I edit cards and download PNG or PDF for free like Canva?", "Yes. Open the Free Studio, click directly on any text on the card to edit it, and download PNG, JPG, or PDF files without logging in or paying."],
  ["Why pay ₹99 when I can download an image for free?", "A static image cannot collect RSVPs, give guests one-tap Google Maps or calendar buttons, or update automatically if your venue or schedule changes. ₹99 unlocks a live interactive link, RSVP dashboard, QR pass, and test invoice PDF."],
  ["Do my guests need an app or account?", "No. Guests open the link in any browser and respond in seconds without downloading anything."],
  ["Do I have to fill both English and Tamil?", "No. You can use a single language (English by default, or Tamil) or turn on bilingual mode only if you want both."],
  ["What happens if a venue or time changes after sending?", "Edit the invitation in your dashboard — the link never changes. Everyone sees the updated details immediately."],
  ["How does family RSVP work?", "One response covers the whole household: representative name, total attendees, per-event counts, and meal/stay preferences."],
  ["How long does the published invitation stay live?", "12 months from publishing, or 60 days after your final event — whichever is later."],
  ["Is this a real payment?", "No. Payments run in Razorpay TEST MODE and invoices are clearly marked as test documents."],
];

export default function FaqPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <AnimatedHeader />

      <main id="main-content" className="mx-auto w-full max-w-[1100px] flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <p className="eyebrow">Frequently asked</p>
        <h1 className="font-display mt-2 text-4xl font-bold tracking-tight text-[var(--is-color-ink-950)] sm:text-5xl">
          Questions, answered
        </h1>
        <p className="mt-2 text-base text-[var(--is-color-ink-700)]">
          Everything about free downloads, direct card editing, family RSVPs, and ₹99 publishing.
        </p>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {faqs.map(([q, a]) => (
            <details
              key={q}
              open
              className="group rounded-[14px] border border-[var(--is-color-paper-200)] bg-[var(--is-color-paper-0)] p-5 shadow-sm"
            >
              <summary className="font-display flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold text-[var(--is-color-ink-950)]">
                <span>{q}</span>
                <span className="text-base text-[var(--is-color-terracotta-600)] transition-transform group-open:rotate-45" aria-hidden="true">
                  +
                </span>
              </summary>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--is-color-ink-700)]">{a}</p>
            </details>
          ))}
        </div>

        <div className="mt-10 text-center">
          <p className="text-base text-[var(--is-color-ink-700)]">
            Still wondering about something?{" "}
            <Link href="/support" className="font-semibold text-[var(--is-color-terracotta-600)] underline underline-offset-4">
              Reach out to support →
            </Link>
          </p>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
