import Link from "next/link";
import { AnimatedHeader } from "@/components/marketing/AnimatedHeader";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { GetStartedLink } from "@/components/marketing/GetStartedLink";
import { CompetitorComparison } from "@/components/marketing/CompetitorComparison";
import { Reveal } from "@/components/Reveal";

const PILLARS = [
  {
    eyebrow: "01 · Tamil & English first",
    title: "Bilingual by design, never bolted on",
    body: "Every ceremony name, family blessing and venue line carries Tamil and English side by side. Fonts are loaded cleanly with automatic overflow measurement so long Tamil compound words wrap gracefully on 320px phones.",
  },
  {
    eyebrow: "02 · Invitation Health Check",
    title: "Catch missing details before guests do",
    body: "Deterministic checks flag missing muhurtham dates, overlapping ceremonies, incomplete venue addresses, broken map links, low colour contrast and Tamil text overflow — and jump straight to the exact field to fix it.",
  },
  {
    eyebrow: "03 · Smart Template Switching",
    title: "Change the look without losing a word",
    body: "Your names, family lines, ceremonies, venues and photos live in a structured document separate from the visual card. Switch templates anytime within your occasion without re-entering anything.",
  },
  {
    eyebrow: "04 · Family RSVP",
    title: "One reply for the whole household",
    body: "Guests never download an app or create an account. One family representative enters total guests and per-ceremony headcounts (Muhurtham, Reception, Grihapravesam), then receives a private edit link if plans change.",
  },
  {
    eyebrow: "05 · One living link",
    title: "Update times or venues after publishing",
    body: "If the mandapam hall shifts or the reception moves an hour later, edit once in your host workspace. The shared invitation URL never changes and every guest sees the latest details immediately.",
  },
  {
    eyebrow: "06 · Privacy & light guest pages",
    title: "Fast on 4G, respectful of elders",
    body: "Guest pages avoid heavy 3D bundles, offer a one-tap Simple Text mode, honour reduced-motion preferences, and never expose pending-guest lists or other families' responses.",
  },
] as const;

export default function FeaturesPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <AnimatedHeader />
      <main id="main-content" className="mx-auto w-full max-w-5xl flex-1 px-5 py-14 sm:py-20">
        <p className="eyebrow">Platform capabilities</p>
        <h1 className="font-display mt-3 text-4xl tracking-tight sm:text-5xl">
          Thoughtfully built for Indian celebrations.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[var(--is-color-ink-700)]">
          From multi-ceremony Tamil weddings to intimate housewarmings, InviteStudio keeps your
          storytelling personal and your guest counts effortless.
        </p>

        <div className="mt-12 grid gap-6 sm:grid-cols-2">
          {PILLARS.map((p, idx) => (
            <Reveal key={p.eyebrow} delay={idx * 35}>
              <article className="h-full rounded-[16px] border border-[var(--is-color-ink-800)]/12 bg-[var(--is-color-paper-0)] p-6 shadow-[0_6px_20px_rgba(20,16,12,0.04)]">
                <p className="eyebrow">{p.eyebrow}</p>
                <h2 className="font-display mt-2 text-2xl text-[var(--is-color-ink-950)]">{p.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-[var(--is-color-ink-700)]">{p.body}</p>
              </article>
            </Reveal>
          ))}
        </div>

        <div className="mt-14">
          <CompetitorComparison />
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
          <GetStartedLink className="atelier-button">
            Get started <span aria-hidden="true">↗</span>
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
