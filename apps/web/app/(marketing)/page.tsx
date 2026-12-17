import Link from "next/link";
import { AnimatedHeader } from "@/components/marketing/AnimatedHeader";
import { Hero } from "@/components/marketing/Hero";
import { ProductStory } from "@/components/marketing/ProductStory";
import { TemplateShowcase } from "@/components/marketing/TemplateShowcase";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { Kolam } from "@/components/marketing/Kolam";
import { Reveal } from "@/components/Reveal";
import { WebsiteEntrance } from "@/components/marketing/WebsiteEntrance";
import { MultiCardSuite } from "@/components/marketing/MultiCardSuite";
import { HeritageGallery } from "@/components/marketing/HeritageGallery";
import { GetStartedLink } from "@/components/marketing/GetStartedLink";
import { CompetitorComparison } from "@/components/marketing/CompetitorComparison";
import { ScrollCinema } from "@/components/marketing/ScrollCinema";
import { EditorialBento } from "@/components/marketing/EditorialBento";
import { GuestPassPreview } from "@/components/marketing/GuestPassPreview";

const MARQUEE_ITEMS = [
  "Wedding · திருமணம்",
  "Muhurtham · முகூர்த்தம்",
  "Engagement · நிச்சயதார்த்தம்",
  "Housewarming · கிருகப் பிரவேசம்",
  "Birthday · பிறந்தநாள்",
  "Family RSVP · குடும்ப அழைப்பு",
  "One Living Link",
];

export default function Landing() {
  return (
    <>
      <WebsiteEntrance />
      <AnimatedHeader />
      <main id="main-content" className="overflow-x-clip">
        <Hero />

        {/* Ceremonial marquee ribbon */}
        <div
          className="overflow-hidden border-t border-[var(--atelier-rule)] bg-[var(--is-color-paper-0)] py-3"
          aria-hidden="true"
        >
          <div className="is-marquee-track items-center gap-8 text-xs font-medium tracking-[0.18em] text-[var(--is-color-ink-700)] uppercase">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
              <span key={idx} className="inline-flex items-center gap-8 whitespace-nowrap">
                <span>{item}</span>
                <span className="text-[var(--is-color-gold-500)]">✦</span>
              </span>
            ))}
          </div>
        </div>

        <Reveal>
          <div className="atelier-manifesto story-beat relative overflow-hidden">
            <div className="relative z-10">
              <p>A celebration begins long before the day.</p>
              <p>
                It begins with <em>“you’re invited.”</em>
              </p>
            </div>
          </div>
        </Reveal>
        <ScrollCinema />
        <ProductStory chapter="invitation" />
        <MultiCardSuite />
        <TemplateShowcase />
        <HeritageGallery />
        <EditorialBento />
        <ProductStory chapter="customise" />
        <GuestPassPreview />
        <CompetitorComparison />
        <Reveal>
          <section className="closing-invitation relative overflow-hidden">
            <div className="relative z-10">
              <Kolam className="closing-kolam" />
              <p className="eyebrow">05 / Ready for your people</p>
              <h2>
                Let the celebration
                <br />
                <em>begin with you.</em>
              </h2>
              <p>One invitation. One living link. ₹99 to publish.</p>
              <p>Free to customise, preview and health-check. Payments in test mode.</p>
              <GetStartedLink className="atelier-button is-foil-shine relative overflow-hidden">
                Get started <span aria-hidden="true">↗</span>
              </GetStartedLink>
              <Link href="/pricing" className="atelier-link">
                See pricing details
              </Link>
            </div>
          </section>
        </Reveal>
      </main>
      <SiteFooter />
    </>
  );
}
