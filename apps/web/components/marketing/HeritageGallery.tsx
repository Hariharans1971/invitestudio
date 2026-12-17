"use client";

import { Reveal } from "@/components/Reveal";
import { CardCorners } from "@/components/card/CardOrnament";
import { TiltCard } from "@/components/card/CardAtmosphere";

const HERITAGE_CARDS = [
  {
    src: "/images/temple-gopuram.jpg",
    alt: "South Indian temple gopuram and carved stone pillared courtyard in golden morning sunlight",
    eyebrow: "Temple Blessing",
    title: "Kovil Gopuram",
    tamil: "கோவில் கோபுரம் · சுப முகூர்த்தம்",
    caption: "Auspicious temple corridors bathed in morning light.",
  },
  {
    src: "/images/temple-lamps.jpg",
    alt: "Traditional brass Kuthuvilakku oil lamps glowing with fresh jasmine and marigold garlands",
    eyebrow: "Sacred Light",
    title: "Kuthuvilakku & Malli",
    tamil: "குத்துவிளக்கு · மல்லிகை மாலை",
    caption: "Warm brass lamps and fresh jasmine welcoming your guests.",
  },
  {
    src: "/images/kolam-courtyard.jpg",
    alt: "White rice-flour Kolam mandala drawn on terracotta courtyard stone beside a brass uruli with lotus petals",
    eyebrow: "Threshold Art",
    title: "Morning Kolam",
    tamil: "வாசல் கோலம் · நல்வரவு",
    caption: "Hand-drawn kolam geometry symbolizing warmth and prosperity.",
  },
  {
    src: "/images/mandapam-floral.jpg",
    alt: "Carved wood South Indian wedding mandapam archway with mango leaf thoranam, jasmine and marigold garlands",
    eyebrow: "Ceremony Stage",
    title: "Mandapam Thoranam",
    tamil: "மாவிலைத் தோரணம் · திருமண மேடை",
    caption: "Mango leaf toranams and silk drapes ready for the vows.",
  },
];

const FEATURE_PILLARS = [
  {
    badge: "01",
    title: "Sealed Folio & Postage Stamp",
    body: "Guests break a custom monogram wax seal on an envelope lined with kolam motif & postmark.",
  },
  {
    badge: "02",
    title: "Live Muhurtham Countdown",
    body: "Real-time Days, Hours, Minutes & Seconds ticker counting down to your auspicious hour.",
  },
  {
    badge: "03",
    title: "One-Tap Calendar (.ics)",
    body: "Guests save every ceremony with IST timings and venue address straight to Apple or Google Calendar.",
  },
  {
    badge: "04",
    title: "Family RSVP & Maps",
    body: "Per-ceremony family headcounts with direct Google Maps pins — no guest login needed.",
  },
];

/**
 * Editorial showcase of authentic South Indian temple, lamp, kolam, and mandapam imagery
 * paired with luxury e-invite feature highlights.
 */
export function HeritageGallery() {
  return (
    <section
      className="rule bg-[var(--is-color-paper-100)] py-20 sm:py-24"
      aria-label="Temple and celebration heritage gallery"
    >
      <div className="mx-auto max-w-6xl px-5">
        <div className="max-w-2xl">
          <p className="eyebrow">02B / Rooted in South Indian tradition</p>
          <h2 className="font-display mt-2 text-3xl leading-[1.15] tracking-tight sm:text-5xl">
            Temples, brass lamps &amp;{" "}
            <em className="text-[var(--is-color-maroon-800)] italic font-normal">
              living heritage.
            </em>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--is-color-ink-700)] sm:text-base">
            Every card pairs authentic cultural photography and hand-drawn motifs with modern guest
            conveniences — live countdowns, calendar exports, and instant map directions.
          </p>
        </div>

        {/* 4 Framed Temple & Ceremony Photo Cards */}
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {HERITAGE_CARDS.map((item, idx) => (
            <Reveal key={item.title} delay={idx * 70}>
              <TiltCard intensity={6} className="h-full rounded-[18px]">
                <article className="group relative flex h-full flex-col overflow-hidden rounded-[18px] border border-[var(--is-color-gold-500)]/45 bg-[var(--is-color-paper-50)] p-3 shadow-[0_14px_38px_rgba(20,16,12,0.08)]">
                  <CardCorners layout="ceremonial" color="var(--is-color-gold-500)" />
                  <div className="relative h-56 overflow-hidden rounded-t-[110px] rounded-b-[10px] border border-[var(--is-color-gold-500)]/50">
                    <img
                      src={item.src}
                      alt={item.alt}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                    />
                    <div
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#14100c]/35 via-transparent to-transparent"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="px-2 pt-4 pb-2 text-center">
                    <p className="eyebrow text-[10px]">{item.eyebrow}</p>
                    <h3 className="font-display mt-1 text-xl text-[var(--is-color-maroon-800)]">
                      {item.title}
                    </h3>
                    <p lang="ta" className="font-tamil mt-0.5 text-xs text-[var(--is-color-ink-700)]">
                      {item.tamil}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--is-color-ink-600)]">
                      {item.caption}
                    </p>
                  </div>
                </article>
              </TiltCard>
            </Reveal>
          ))}
        </div>

        {/* Luxury E-Invite Feature Highlights */}
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURE_PILLARS.map((f) => (
            <div
              key={f.badge}
              className="rounded-[14px] border border-[var(--atelier-rule)] bg-[var(--is-color-paper-0)] p-5 shadow-[0_4px_18px_rgba(20,16,12,0.04)] transition-transform duration-300 hover:-translate-y-1"
            >
              <span className="eyebrow">{f.badge}</span>
              <h3 className="font-display mt-1.5 text-lg text-[var(--is-color-ink-950)]">
                {f.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--is-color-ink-700)]">
                {f.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

