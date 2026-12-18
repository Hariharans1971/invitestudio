import Link from "next/link";
import { AnimatedHeader } from "@/components/marketing/AnimatedHeader";
import { Hero } from "@/components/marketing/Hero";
import { ScrollEntranceDoors } from "@/components/marketing/ScrollEntranceDoors";
import { ProductStory } from "@/components/marketing/ProductStory";
import { TemplateShowcase } from "@/components/marketing/TemplateShowcase";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { MultiCardSuite } from "@/components/marketing/MultiCardSuite";
import { CompetitorComparison } from "@/components/marketing/CompetitorComparison";
import { ScrollCinema } from "@/components/marketing/ScrollCinema";
import { EditorialBento } from "@/components/marketing/EditorialBento";
import { GuestPassPreview } from "@/components/marketing/GuestPassPreview";

const MARQUEE_ITEMS = [
  "Weddings",
  "Birthdays",
  "Engagements",
  "Housewarmings",
  "Free PNG & PDF Download",
  "Direct On-Card Editing",
  "Family RSVP",
  "One Living Link",
];

export default function Landing() {
  return (
    <>
      <AnimatedHeader />
      <main id="main-content" className="overflow-x-clip">
        <ScrollEntranceDoors>
          <Hero />
        </ScrollEntranceDoors>

        {/* Occasions & capabilities ticker */}
        <div
          className="overflow-hidden border-t border-b border-[var(--is-color-paper-200)] bg-[var(--is-color-paper-100)] py-3"
          aria-hidden="true"
        >
          <div className="is-marquee-track items-center gap-8 text-xs font-semibold tracking-[0.12em] text-[var(--is-color-ink-700)] uppercase">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
              <span key={idx} className="inline-flex items-center gap-8 whitespace-nowrap">
                <span>{item}</span>
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--is-color-terracotta-600)]" />
              </span>
            ))}
          </div>
        </div>

        <ScrollCinema />
        <TemplateShowcase />
        <EditorialBento />
        <MultiCardSuite />
        <ProductStory chapter="invitation" />
        <ProductStory chapter="customise" />
        <GuestPassPreview />
        <CompetitorComparison />

        <section className="closing-invitation relative overflow-hidden">
          <div className="mx-auto max-w-3xl">
            <p className="eyebrow">Ready in minutes</p>
            <h2>Design free. Publish only if you need a live link.</h2>
            <p>Edit directly on the card and export PNG, JPG, or PDF free — no account required.</p>
            <p>Need live RSVPs, Google Maps, and updates? Publish for ₹99 one-time (test mode).</p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
              <Link href="/studio" className="atelier-button !m-0">
                Open free studio →
              </Link>
              <Link href="/pricing" className="atelier-link">
                See pricing details
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
