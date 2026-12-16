"use client";

import type { InvitationContent, TemplateSummary } from "@/lib/api";

/**
 * Guest-view preview renderer (editor drawer + guest page share this logic shape).
 * Lightweight: CSS transitions only, no heavy 3D libraries (NFR-PERF-001).
 */
export function GuestPreview({
  content,
  template,
  device,
  language = "en",
  opened = true,
}: {
  content: InvitationContent;
  template: TemplateSummary | null;
  device: "mobile" | "desktop";
  language?: "en" | "ta";
  opened?: boolean;
}) {
  const palette = template?.palettes.find((p) => p.id === content.appearance.paletteId) ?? template?.palettes[0];
  const bg = palette?.bg ?? "#fdfbf6";
  const fg = palette?.fg ?? "#1f1a14";
  const accent = palette?.accent ?? "#b4451f";
  const hero = content.photos.find((p) => p.role === "hero") ?? content.photos[0];

  const ceremonies = [...content.ceremonies].sort((a, b) =>
    `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`),
  );

  return (
    <div
      className={`mx-auto overflow-hidden rounded-[14px] shadow-[0_10px_40px_rgba(20,16,12,0.18)] transition-all ${
        device === "mobile" ? "w-[320px]" : "w-full max-w-xl"
      }`}
      style={{ background: bg, color: fg }}
    >
      <div className="px-6 py-10 text-center" style={{ minHeight: device === "mobile" ? 420 : 300 }}>
        {!opened ? (
          <div className="flex flex-col items-center gap-3 py-16">
            <div
              className="flex h-16 w-16 items-center justify-center rounded-full text-2xl"
              style={{ background: accent, color: bg }}
            >
              ✉
            </div>
            <p className="text-sm opacity-70">Tap to open</p>
          </div>
        ) : (
          <>
            {hero && (
              <img
                src={hero.storageKey ? `/api/media/${hero.storageKey}` : ""}
                alt=""
                className="mx-auto mb-6 h-32 w-32 rounded-full object-cover"
                style={{ border: `2px solid ${accent}` }}
              />
            )}
            <p className="text-[0.65rem] tracking-[0.3em] uppercase opacity-70">You are invited</p>
            <h2 className="font-display mt-3 text-2xl leading-snug" style={{ color: accent }}>
              {pick(content.names, language) || "Your names here"}
            </h2>
            {content.familyLines.length > 0 && (
              <p className="mt-2 text-xs opacity-80">
                {pick(content.familyLines[0]!, language)}
              </p>
            )}
            <div className="mx-auto my-5 h-px w-16" style={{ background: accent, opacity: 0.5 }} />
            <div className="space-y-4 text-left">
              {ceremonies.length === 0 && (
                <p className="text-center text-sm opacity-60">Add ceremonies to see them here</p>
              )}
              {ceremonies.map((cer) => {
                const venue = content.venues.find((v) => v.id === cer.venueId);
                return (
                  <div key={cer.id} className="rounded-[10px px-4 py-3" style={{ background: `${fg}0d` }}>
                    <p className="font-display text-base" style={{ color: accent }}>
                      {pick(cer.name, language) || "Ceremony"}
                    </p>
                    <p className="mt-1 text-xs opacity-90">
                      {cer.date} · {cer.startTime}
                      {cer.endsNextDay ? " (+1)" : `–${cer.endTime}`}
                      {cer.endsNextDay ? "" : ""}
                    </p>
                    {venue && (
                      <p className="mt-0.5 text-xs opacity-70">
                        {pick(venue.name, language)} — {venue.address || "address TBD"}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
            <div
              className="mt-6 inline-block rounded-full px-6 py-2.5 text-sm font-medium"
              style={{ background: accent, color: bg }}
            >
              RSVP
            </div>
          </>
        )}
      </div>
      <div className="px-6 pb-4 text-center text-[0.6rem] opacity-50">Made with InviteStudio</div>
    </div>
  );
}

function pick(text: { en: string; ta: string }, language: "en" | "ta"): string {
  return (language === "ta" ? text.ta || text.en : text.en || text.ta) ?? "";
}
