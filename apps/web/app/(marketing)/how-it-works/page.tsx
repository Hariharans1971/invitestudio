import Link from "next/link";
import { AnimatedHeader } from "@/components/marketing/AnimatedHeader";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { Reveal } from "@/components/Reveal";

const sections = [
  {
    tag: "Pick a template",
    title: "Choose a compact card design",
    body: "Start with clean, fixed-proportion card templates for weddings, birthdays, engagements, housewarmings, and more — with zero clutter.",
  },
  {
    tag: "Direct editing",
    title: "Click on the card to edit",
    body: "Click directly on the headline, subtitle, date, or venue right on the preview to customize your card without deleting pre-filled dummy text.",
  },
  {
    tag: "Free export",
    title: "Download PNG, JPG, or PDF free",
    body: "Just want an image to send on WhatsApp or print? Export high-resolution files right from the studio for free without signing up.",
  },
  {
    tag: "Switch styles",
    title: "Change themes without re-typing",
    body: "Swap color palettes or switch templates within your occasion anytime while keeping every detail intact.",
  },
  {
    tag: "Publish for ₹99",
    title: "Unlock a living interactive link",
    body: "Pay ₹99 once (test mode in this build) to publish a permanent link with an automated test PDF invoice and downloadable QR pass.",
  },
  {
    tag: "Collect RSVPs",
    title: "Track headcounts & update live",
    body: "Guests RSVP without accounts, get Google Maps & calendar buttons, and see live updates whenever you edit timings or venues.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <AnimatedHeader />

      <main id="main-content" className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <p className="eyebrow">How InviteStudio works</p>
        <h1 className="font-display mt-2 text-4xl font-bold tracking-tight text-[var(--is-color-ink-950)] sm:text-5xl">
          From blank card to free download or living link in minutes.
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-[var(--is-color-ink-700)]">
          Design freely like Canva and export images at no cost — or publish an interactive
          invitation link with family RSVP tracking for ₹99.
        </p>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {sections.map((s, idx) => (
            <Reveal key={s.tag} delay={idx * 30}>
              <section className="h-full rounded-[16px] border border-[var(--is-color-paper-200)] bg-[var(--is-color-paper-0)] p-6 shadow-sm">
                <p className="eyebrow">{s.tag}</p>
                <h2 className="font-display mt-2 text-xl font-bold text-[var(--is-color-ink-950)]">{s.title}</h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--is-color-ink-700)]">{s.body}</p>
              </section>
            </Reveal>
          ))}
        </div>

        <section
          aria-label="Included deliverables"
          className="mt-10 rounded-[18px] border border-[var(--is-color-paper-200)] bg-[var(--is-color-paper-100)] p-6 sm:p-8"
        >
          <p className="eyebrow">Delivered instantly on ₹99 test payment</p>
          <h2 className="font-display mt-1.5 text-2xl font-bold text-[var(--is-color-ink-950)]">
            What you receive right after checkout
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <div className="rounded-[12px] border border-[var(--is-color-paper-200)] bg-[var(--is-color-paper-0)] p-5">
              <p className="text-sm font-bold text-[var(--is-color-terracotta-600)]">Living Invitation URL</p>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--is-color-ink-700)]">
                A permanent <code className="rounded bg-[var(--is-color-paper-100)] px-1">/i/slug</code> invitation link with one-tap WhatsApp share.
              </p>
            </div>
            <div className="rounded-[12px] border border-[var(--is-color-paper-200)] bg-[var(--is-color-paper-0)] p-5">
              <p className="text-sm font-bold text-[var(--is-color-terracotta-600)]">Test Invoice PDF</p>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--is-color-ink-700)]">
                A downloadable PDF receipt marked <span className="font-semibold">TEST DOCUMENT</span> with order and payment IDs.
              </p>
            </div>
            <div className="rounded-[12px] border border-[var(--is-color-paper-200)] bg-[var(--is-color-paper-0)] p-5">
              <p className="text-sm font-bold text-[var(--is-color-terracotta-600)]">QR Pass &amp; RSVP Dashboard</p>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--is-color-ink-700)]">
                Downloadable QR PNG for printed cards plus live headcounts and CSV guest exports.
              </p>
            </div>
          </div>
        </section>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link href="/studio" className="atelier-button">
            Open free studio →
          </Link>
          <Link href="/showcase" className="atelier-link">
            Explore templates
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
