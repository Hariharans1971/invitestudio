import Link from "next/link";
import { AnimatedHeader } from "@/components/marketing/AnimatedHeader";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { GetStartedLink } from "@/components/marketing/GetStartedLink";
import { Reveal } from "@/components/Reveal";

const sections = [
  {
    step: "01",
    title: "Choose your design",
    body: "Pick from curated templates crafted for weddings, engagements, birthdays and housewarmings. Every design renders Tamil and English together — no broken glyphs, no overflow surprises.",
  },
  {
    step: "02",
    title: "Fill in the details",
    body: "A calm form studio: names, family lines, ceremonies with times and venues, up to three photographs. Watch the live mobile & desktop greeting card update as you type.",
  },
  {
    step: "03",
    title: "Switch designs freely",
    body: "Changed your mind about the look? Switch templates without re-entering anything. Your content lives separately from the design.",
  },
  {
    step: "04",
    title: "Run the health check",
    body: "Missing muhurtham time? Venue without an address? Text overflowing in Tamil? The health check catches these before your guests do — and jumps straight to the fix.",
  },
  {
    step: "05",
    title: "Publish for ₹99",
    body: "Pay once (test mode in this build). Your greeting card goes live at a private link. A test PDF invoice is generated automatically.",
  },
  {
    step: "06",
    title: "Share and relax",
    body: "Send the link on WhatsApp. Guests break the seal in any browser — no app, no account — and RSVP for themselves or the whole family, ceremony by ceremony.",
  },
  {
    step: "07",
    title: "Update anytime",
    body: "Venue moved? Time changed? Edit after publishing. The link stays the same, and your dashboard shows live headcounts ready for the caterer.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <AnimatedHeader />

      <main id="main-content" className="mx-auto w-full max-w-4xl flex-1 px-5 py-14 sm:py-20">
        <p className="eyebrow">How InviteStudio works</p>
        <h1 className="font-display mt-3 text-4xl tracking-tight sm:text-5xl">
          From blank card to living link in minutes.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[var(--is-color-ink-700)]">
          Thoughtfully structured for Indian celebrations — multi-ceremony schedules, bilingual
          Tamil &amp; English cards, and family-level RSVPs.
        </p>

        <div className="mt-12 grid gap-5 sm:grid-cols-2">
          {sections.map((s, idx) => (
            <Reveal key={s.step} delay={idx * 40}>
              <section className="h-full rounded-[16px] border border-[var(--is-color-ink-800)]/12 bg-[var(--is-color-paper-0)] p-6 shadow-[0_6px_22px_rgba(20,16,12,0.04)] transition-shadow hover:shadow-[0_12px_30px_rgba(20,16,12,0.08)]">
                <p className="eyebrow">{s.step}</p>
                <h2 className="font-display mt-2 text-xl text-[var(--is-color-ink-950)]">{s.title}</h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--is-color-ink-700)]">{s.body}</p>
              </section>
            </Reveal>
          ))}
        </div>

        <section
          aria-label="Included deliverables"
          className="mt-12 rounded-[18px] border border-[var(--is-color-gold-500)]/45 bg-[var(--is-color-paper-100)] p-6 sm:p-8"
        >
          <p className="eyebrow">Delivered instantly on test payment</p>
          <h2 className="font-display mt-1.5 text-2xl text-[var(--is-color-ink-950)]">
            What you receive right after checkout
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <div className="rounded-[12px] border border-[var(--atelier-rule)] bg-[var(--is-color-paper-0)] p-4">
              <p className="text-xs font-semibold text-[var(--is-color-maroon-800)]">01 · Living URL</p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--is-color-ink-700)]">
                A permanent <code className="rounded bg-[var(--is-color-paper-100)] px-1">/i/slug</code> invitation link with one-tap WhatsApp share.
              </p>
            </div>
            <div className="rounded-[12px] border border-[var(--atelier-rule)] bg-[var(--is-color-paper-0)] p-4">
              <p className="text-xs font-semibold text-[var(--is-color-maroon-800)]">02 · Test Invoice PDF</p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--is-color-ink-700)]">
                A bilingual ReportLab PDF receipt marked <span className="font-medium">TEST DOCUMENT</span> with order &amp; payment IDs.
              </p>
            </div>
            <div className="rounded-[12px] border border-[var(--atelier-rule)] bg-[var(--is-color-paper-0)] p-4">
              <p className="text-xs font-semibold text-[var(--is-color-maroon-800)]">03 · QR Gate Pass</p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--is-color-ink-700)]">
                Downloadable QR PNG for printed inserts plus live RSVP headcount &amp; CSV exports.
              </p>
            </div>
          </div>
        </section>

        <div className="mt-14 flex flex-wrap items-center justify-center gap-4">
          <GetStartedLink className="atelier-button">
            Get started — free <span aria-hidden="true">↗</span>
          </GetStartedLink>
          <Link href="/showcase" className="atelier-link">
            Explore design showcase →
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
