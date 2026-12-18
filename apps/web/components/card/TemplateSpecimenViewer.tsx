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
      names: { en: "Maya & Liam", ta: "மாயா & லியாம்" },
      family: { en: "Join us for our wedding celebration", ta: "திருமண விழாவிற்கு அன்புடன் அழைக்கிறோம்" },
      cer: { en: "Ceremony & Dinner", ta: "விழா & விருந்து" },
      venue: { en: "Glasshouse Pavilion", ta: "கிளாஸ்ஹவுஸ் மண்டபம்" },
    },
    engagement: {
      names: { en: "Nikhil & Sara", ta: "நிகில் & சாரா" },
      family: { en: "Celebrating our engagement", ta: "நிச்சயதார்த்த விழா" },
      cer: { en: "Engagement Reception", ta: "நிச்சயதார்த்தம்" },
      venue: { en: "Skyline Terrace", ta: "ஸ்கைலைன் டெரஸ்" },
    },
    birthday: {
      names: { en: "Aria turns 5", ta: "ஆரியா 5வது பிறந்தநாள்" },
      family: { en: "Games, cake & dinner", ta: "பிறந்தநாள் விருந்து" },
      cer: { en: "Birthday Party", ta: "பிறந்தநாள் விழா" },
      venue: { en: "Garden Loft", ta: "கார்டன் லாப்ட்" },
    },
    housewarming: {
      names: { en: "The Rao Family", ta: "ராவ் குடும்பத்தினர்" },
      family: { en: "Step into our new home", ta: "புதிய இல்லம் புகுவிழா" },
      cer: { en: "Open House & Brunch", ta: "கிருகப் பிரவேசம்" },
      venue: { en: "312 Elm Street", ta: "312 எல்ம் தெரு" },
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
        date: "2027-02-14",
        startTime: "18:00",
        endTime: "21:00",
        endsNextDay: false,
        venueId: "sample-v1",
      },
    ],
    venues: [
      {
        id: "sample-v1",
        name: s.venue,
        address: "240 Harbor Blvd, City Center",
        mapLink: "https://maps.google.com/?q=City+Center",
      },
    ],
    photos: [],
    appearance: {
      templateId: template.id,
      paletteId: paletteId ?? template.palettes[0]?.id ?? "default",
      typographyId: template.typographies[0]?.id ?? "default",
      animationId: template.animations[0]?.id ?? "default",
    },
    languages: ["en"],
    passwordHash: null,
    rsvpDeadline: null,
  };
}

/**
 * Interactive greeting card + envelope specimen viewer for /showcase and template modals.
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
        <div className="flex items-center gap-1 rounded-full border border-[var(--is-color-paper-300)] bg-[var(--is-color-paper-0)] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => {
              setJustOpened(false);
              setOpened(false);
            }}
            aria-pressed={!opened}
            className={`rounded-full px-3 py-1 font-medium transition-colors ${
              !opened
                ? "bg-[var(--is-color-terracotta-600)] text-white"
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
            className={`rounded-full px-3 py-1 font-medium transition-colors ${
              opened
                ? "bg-[var(--is-color-terracotta-600)] text-white"
                : "text-[var(--is-color-ink-700)]"
            }`}
          >
            Card
          </button>
        </div>

        <div className="flex items-center gap-2">
          {template.palettes.map((pal, idx) => (
            <button
              key={pal.id}
              type="button"
              onClick={() => setPaletteIdx(idx)}
              aria-label={`Preview ${pal.name} palette`}
              aria-pressed={idx === paletteIdx}
              className={`h-6 w-6 rounded-full border transition-transform hover:scale-110 ${
                idx === paletteIdx
                  ? "scale-110 border-[var(--is-color-ink-950)] ring-2 ring-[var(--is-color-terracotta-600)]"
                  : "border-[var(--is-color-paper-300)]"
              }`}
              style={{ background: pal.bg, boxShadow: `inset 0 0 0 2px ${pal.accent}` }}
            />
          ))}
        </div>

        <div className="flex items-center gap-1 rounded-full border border-[var(--is-color-paper-300)] bg-[var(--is-color-paper-0)] p-0.5 text-xs">
          {(["en", "ta"] as const).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLang(l)}
              aria-pressed={lang === l}
              className={`rounded-full px-3 py-1 font-medium transition-colors ${
                lang === l
                  ? "bg-[var(--is-color-ink-950)] text-white"
                  : "text-[var(--is-color-ink-700)]"
              }`}
            >
              {l === "en" ? "English" : "தமிழ்"}
            </button>
          ))}
        </div>
      </div>

      {opened ? (
        <GreetingCard
          content={sampleContent}
          template={template}
          language={lang}
          animateReveal
          showGate={justOpened}
        />
      ) : (
        <div className="rounded-[20px] border border-[var(--is-color-paper-200)] bg-[var(--is-color-paper-0)] py-6">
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
      )}
    </div>
  );
}
