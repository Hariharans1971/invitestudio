"use client";

import { useState } from "react";
import type { InvitationContent, TemplateSummary } from "@/lib/api";
import { GreetingCard } from "./GreetingCard";
import { InvitationEnvelope } from "./InvitationEnvelope";

export function sampleContentForTemplate(template: TemplateSummary, paletteId?: string): InvitationContent {
  const samples: Record<
    string,
    { names: { en: string; ta: string }; family: { en: string; ta: string }; cer: { en: string; ta: string }; venue: { en: string; ta: string } }
  > = {
    wedding: {
      names: { en: "Karthik & Priya", ta: "கார்த்திக் & பிரியா" },
      family: { en: "Together with our families", ta: "பெற்றோர் & குடும்பத்தார் ஆசியுடன்" },
      cer: { en: "Muhurtham", ta: "முகூர்த்தம்" },
      venue: { en: "Sri Krishna Mandapam", ta: "ஸ்ரீ கிருஷ்ணா மண்டபம்" },
    },
    engagement: {
      names: { en: "Arjun & Meera", ta: "அர்ஜுன் & மீரா" },
      family: { en: "With blessings and joy", ta: "பெற்றோர் சம்மதத்துடன்" },
      cer: { en: "Nichayathartham", ta: "நிச்சயதார்த்தம்" },
      venue: { en: "Lotus Courtyard", ta: "தாமரை மண்டபம்" },
    },
    birthday: {
      names: { en: "Aadhav turns 5!", ta: "ஆதவ் 5வது பிறந்தநாள்" },
      family: { en: "Join us for laughter & dinner", ta: "அனைவரும் வருக!" },
      cer: { en: "Birthday Celebration", ta: "பிறந்தநாள் விழா" },
      venue: { en: "The Banyan Terrace", ta: "ஆலமரத் தோட்டம்" },
    },
    housewarming: {
      names: { en: "The Sundar Family", ta: "சுந்தர் குடும்பத்தினர்" },
      family: { en: "Warming our new home", ta: "புதிய இல்லம் புகுவிழா" },
      cer: { en: "Gruhapravesam", ta: "கிருகப் பிரவேசம்" },
      venue: { en: "18 Besant Avenue", ta: "18 பெசன்ட் அவென்யூ" },
    },
  };
  const s = samples[template.category] ?? samples.wedding!;
  return {
    schemaVersion: 1,
    title: template.name,
    category: template.category,
    names: s.names,
    familyLines: [s.family],
    wishesEnabled: template.supportsWishes,
    ceremonies: [
      {
        id: "sample-c1",
        name: s.cer,
        date: "2027-02-10",
        startTime: "06:30",
        endTime: "08:30",
        endsNextDay: false,
        venueId: "sample-v1",
      },
    ],
    venues: [
      {
        id: "sample-v1",
        name: s.venue,
        address: "Mylapore, Chennai",
        mapLink: "https://maps.google.com/?q=Chennai",
      },
    ],
    photos: [],
    appearance: {
      templateId: template.id,
      paletteId: paletteId ?? template.palettes[0]?.id ?? "default",
      typographyId: template.typographies[0]?.id ?? "default",
      animationId: template.animations[0]?.id ?? "default",
    },
    languages: ["en", "ta"],
    passwordHash: null,
    rsvpDeadline: null,
  };
}

/**
 * Interactive greeting card + sealed envelope specimen viewer for /templates/[id] and modals.
 */
export function TemplateSpecimenViewer({
  template,
  initialPaletteIndex = 0,
}: {
  template: TemplateSummary;
  initialPaletteIndex?: number;
}) {
  const [paletteIdx, setPaletteIdx] = useState(initialPaletteIndex);
  const [lang, setLang] = useState<"en" | "ta">("en");
  const [opened, setOpened] = useState(true);
  const [justOpened, setJustOpened] = useState(false);

  const activePalette = template.palettes[paletteIdx] ?? template.palettes[0]!;
  const sampleContent = sampleContentForTemplate(template, activePalette.id);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 rounded-full border border-[var(--is-color-ink-800)]/15 bg-[var(--is-color-paper-0)] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => {
              setJustOpened(false);
              setOpened(false);
            }}
            aria-pressed={!opened}
            className={`rounded-full px-3 py-1 transition-colors ${
              !opened
                ? "bg-[var(--is-color-maroon-800)] text-[var(--is-color-paper-50)]"
                : "text-[var(--is-color-ink-700)]"
            }`}
          >
            Envelope
          </button>
          <button
            type="button"
            onClick={() => {
              setJustOpened(true);
              setOpened(true);
            }}
            aria-pressed={opened}
            className={`rounded-full px-3 py-1 transition-colors ${
              opened
                ? "bg-[var(--is-color-maroon-800)] text-[var(--is-color-paper-50)]"
                : "text-[var(--is-color-ink-700)]"
            }`}
          >
            Greeting card
          </button>
        </div>

        <div className="flex items-center gap-1 rounded-full border border-[var(--is-color-ink-800)]/15 bg-[var(--is-color-paper-0)] p-0.5 text-xs">
          {(["en", "ta"] as const).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLang(l)}
              aria-pressed={lang === l}
              className={`rounded-full px-3 py-1 transition-colors ${
                lang === l
                  ? "bg-[var(--is-color-ink-900)] text-[var(--is-color-paper-50)]"
                  : "text-[var(--is-color-ink-700)]"
              }`}
            >
              {l === "en" ? "English" : "தமிழ்"}
            </button>
          ))}
        </div>
      </div>

      {!opened ? (
        <div className="rounded-[20px] border border-[var(--is-color-ink-800)]/10 bg-[var(--is-color-paper-100)] p-4">
          <InvitationEnvelope
            content={sampleContent}
            template={template}
            language={lang}
            compact
            onOpen={() => {
              setJustOpened(true);
              setOpened(true);
            }}
          />
        </div>
      ) : (
        <GreetingCard
          content={sampleContent}
          template={template}
          language={lang}
          compact
          animateReveal
          showGate={justOpened}
        />
      )}

      {template.palettes.length > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          {template.palettes.map((pal, idx) => (
            <button
              key={pal.id}
              type="button"
              onClick={() => setPaletteIdx(idx)}
              aria-pressed={idx === paletteIdx}
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs transition-colors ${
                idx === paletteIdx
                  ? "border-[var(--is-color-ink-900)] bg-[var(--is-color-paper-0)] font-medium"
                  : "border-[var(--is-color-ink-800)]/18 bg-[var(--is-color-paper-0)]/60 text-[var(--is-color-ink-700)]"
              }`}
            >
              <span
                className="h-3.5 w-3.5 rounded-full"
                style={{ background: pal.bg, boxShadow: `inset 0 0 0 2px ${pal.accent}` }}
              />
              {pal.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
