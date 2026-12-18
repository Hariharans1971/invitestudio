import Link from "next/link";
import { AnimatedHeader } from "@/components/marketing/AnimatedHeader";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { CompetitorComparison } from "@/components/marketing/CompetitorComparison";
import { Reveal } from "@/components/Reveal";

const PILLARS = [
  {
    tag: "Canva-style canvas",
    title: "Click directly on the card to edit",
    body: "Click any headline, subtitle, date, or venue right on the invitation preview to customize it immediately — with clean placeholders instead of annoying sample text to delete.",
  },
  {
    tag: "Free downloads",
    title: "Export PNG, JPG & PDF with zero paywall",
    body: "Download crisp, ready-to-share card images for WhatsApp or print completely free without creating an account.",
  },
  {
    tag: "Flexible language",
    title: "English, Tamil, or bilingual when you want it",
    body: "Use a single clean language on your card by default, or turn on bilingual Tamil + English whenever your family needs both.",
  },
  {
    tag: "Pre-publish check",
    title: "Catch missing venues and dates automatically",
    body: "Deterministic checks flag missing event dates, overlapping times, missing addresses, broken map links, and low contrast before you share.",
  },
  {
    tag: "One living link",
    title: "Edit venues or times after sharing",
    body: "If the hall or schedule changes later, update once in your dashboard. The shared URL never changes and every guest sees the latest info.",
  },
  {
    tag: "Family RSVP",
    title: "One reply per household, zero guest logins",
    body: "Guests tap your link in any browser, submit family headcounts and meal notes in seconds, and receive a private edit link plus gate QR pass.",
  },
] as const;

export default function FeaturesPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <AnimatedHeader />
      <main id="main-content" className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <p className="eyebrow">Platform capabilities</p>
        <h1 className="font-display mt-2 text-4xl font-bold tracking-tight text-[var(--is-color-ink-950)] sm:text-5xl">
          Creative control meets live event tracking.
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-[var(--is-color-ink-700)]">
          Design freely and download static images like Canva, or publish an interactive link with
          RSVP headcounts, Google Maps pins, and calendar sync for ₹99.
        </p>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PILLARS.map((p, idx) => (
            <Reveal key={p.tag} delay={idx * 30}>
              <article className="h-full rounded-[16px] border border-[var(--is-color-paper-200)] bg-[var(--is-color-paper-0)] p-6 shadow-sm">
                <p className="eyebrow">{p.tag}</p>
                <h2 className="font-display mt-2 text-xl font-bold text-[var(--is-color-ink-950)]">{p.title}</h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--is-color-ink-700)]">{p.body}</p>
              </article>
            </Reveal>
          ))}
        </div>

        <div className="mt-10">
          <CompetitorComparison />
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link href="/studio" className="atelier-button">
            Open free studio →
          </Link>
          <Link href="/showcase" className="atelier-link">
            Browse templates
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
