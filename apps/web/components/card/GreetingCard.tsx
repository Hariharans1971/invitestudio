"use client";

import { useState } from "react";
import Link from "next/link";
import { contrastRatio, pickTextColor } from "@/lib/contrast";
import type { InvitationContent, TemplateSummary } from "@/lib/api";
import { CardCorners, CardCrest, CardDivider } from "./CardOrnament";

function pick(text: { en: string; ta: string }, language: "en" | "ta"): string {
  return (language === "ta" ? text.ta || text.en : text.en || text.ta) ?? "";
}

export function bestContrastOn(surface: string, candidateA: string, candidateB: string): string {
  return contrastRatio(surface, candidateA) >= contrastRatio(surface, candidateB)
    ? candidateA
    : candidateB;
}

function formatDateParts(iso: string, lang: "en" | "ta"): { full: string; day: string; month: string } {
  if (!iso) return { full: "Date TBA", day: "—", month: "TBA" };
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return { full: iso, day: "—", month: "" };
  return {
    full: d.toLocaleDateString(lang === "ta" ? "ta-IN" : "en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
    day: String(d.getDate()).padStart(2, "0"),
    month: d.toLocaleDateString("en-IN", { month: "short" }).toUpperCase(),
  };
}

/**
 * Compact, fixed-proportion Canva-style greeting card renderer.
 * Supports optional direct click-to-edit inside the studio (`editable` + `onEditContent`).
 */
export function GreetingCard({
  content,
  template,
  language = "en",
  textFirst = false,
  compact = false,
  animateReveal = false,
  showGate = false,
  rsvpHref,
  countdownNode,
  headingTag = "h2",
  editable = false,
  onEditContent,
  className = "",
}: {
  content: InvitationContent;
  template: TemplateSummary | null;
  language?: "en" | "ta";
  textFirst?: boolean;
  compact?: boolean;
  animateReveal?: boolean;
  showGate?: boolean;
  rsvpHref?: string;
  countdownNode?: React.ReactNode;
  headingTag?: "h1" | "h2";
  editable?: boolean;
  onEditContent?: (patch: Partial<InvitationContent>) => void;
  className?: string;
}) {
  const [editingField, setEditingField] = useState<"names" | "line" | "ceremony" | null>(null);

  const palette =
    template?.palettes.find((p) => p.id === content.appearance.paletteId) ?? template?.palettes[0];
  const typography =
    template?.typographies.find((t) => t.id === content.appearance.typographyId) ??
    template?.typographies[0];

  const bg = textFirst ? "#ffffff" : (palette?.bg ?? "#ffffff");
  const fg = textFirst ? "#111111" : (palette?.fg ?? "#111111");
  const accent = textFirst ? "#0f5132" : (palette?.accent ?? "#0f5132");
  const layout = template?.layout ?? "editorial";

  const accentOnBg = textFirst ? fg : pickTextColor(bg, accent, fg);
  const onAccent = textFirst ? "#ffffff" : bestContrastOn(accent, bg, fg);
  const useSansDisplay = typography?.display !== "serif";

  const hero = content.photos.find((p) => p.role === "hero") ?? content.photos[0];
  const ceremonies = [...content.ceremonies].sort((a, b) =>
    `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`),
  );
  const invitationTitle = pick(content.names, language) || content.title || "Event Celebration";

  const revealCls = animateReveal && !textFirst ? "is-card-reveal" : "";
  const categoryLabel = content.category.replace("-", " ").toUpperCase();

  const cardRadius =
    layout === "editorial"
      ? "rounded-[12px]"
      : layout === "minimal"
        ? "rounded-[10px]"
        : "rounded-[18px]";

  const Heading = headingTag;
  const displayNames = pick(content.names, language);
  const primaryLine = content.familyLines[0] ? pick(content.familyLines[0], language) : "";

  function updatePrimaryNames(val: string) {
    if (!onEditContent) return;
    onEditContent({
      names: {
        ...content.names,
        [language]: val,
      },
      title: content.title || val,
    });
  }

  function updatePrimaryLine(val: string) {
    if (!onEditContent) return;
    const next = [...content.familyLines];
    if (next.length === 0) {
      next.push({ en: language === "en" ? val : "", ta: language === "ta" ? val : "" });
    } else {
      next[0] = { ...next[0]!, [language]: val };
    }
    onEditContent({ familyLines: next });
  }

  function updateFirstCeremonyName(val: string) {
    if (!onEditContent) return;
    if (content.ceremonies.length === 0) {
      const future = new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10);
      onEditContent({
        ceremonies: [
          {
            id: `c-${Date.now()}`,
            name: { en: language === "en" ? val : "", ta: language === "ta" ? val : "" },
            date: future,
            startTime: "18:00",
            endTime: "21:00",
            endsNextDay: false,
            venueId: content.venues[0]?.id ?? null,
          },
        ],
      });
      return;
    }
    const next = content.ceremonies.map((c, idx) =>
      idx === 0 ? { ...c, name: { ...c.name, [language]: val } } : c,
    );
    onEditContent({ ceremonies: next });
  }

  return (
    <div className={`relative mx-auto w-full max-w-[390px] ${className}`}>
      <article
        className={`is-greeting-card relative overflow-hidden ${cardRadius} ${revealCls}`}
        style={{
          background: bg,
          color: fg,
          boxShadow: textFirst
            ? "none"
            : "0 20px 44px rgba(15, 23, 42, 0.16), 0 4px 12px rgba(15, 23, 42, 0.08)",
          border: textFirst ? `1px solid ${fg}30` : `1px solid ${accent}55`,
        }}
      >
        {!textFirst && (
          <div
            className="pointer-events-none absolute inset-2.5 rounded-[inherit]"
            style={{ border: `1px solid ${accent}45` }}
            aria-hidden="true"
          />
        )}

        {!textFirst && <CardCorners layout={layout} color={accentOnBg} />}

        <div className={`relative z-10 flex flex-col justify-between ${compact ? "px-4 py-5" : "px-5 py-6"}`}>
          {/* Header block */}
          <header className="text-center">
            {!textFirst && (
              <div className="mb-2.5 flex justify-center" style={{ color: accentOnBg }}>
                <CardCrest layout={layout} className="h-5 w-20" />
              </div>
            )}

            {hero && !textFirst && (
              <div className="mb-3.5 flex justify-center">
                <img
                  src={hero.storageKey ? `/api/media/${hero.storageKey}` : ""}
                  alt=""
                  className="h-24 w-24 rounded-full object-cover shadow-md"
                  style={{ border: `2px solid ${accent}` }}
                />
              </div>
            )}

            <p
              className="text-[11px] font-semibold tracking-[0.2em] uppercase"
              style={{ color: accentOnBg }}
            >
              {categoryLabel}
            </p>

            {editable && editingField === "names" ? (
              <input
                autoFocus
                value={displayNames}
                onChange={(e) => updatePrimaryNames(e.target.value)}
                onBlur={() => setEditingField(null)}
                onKeyDown={(e) => e.key === "Enter" && setEditingField(null)}
                placeholder="Click to add names"
                aria-label="Edit invitation names"
                className="mt-2 w-full rounded-[8px] border border-dashed px-2 py-1 text-center text-2xl font-bold outline-none"
                style={{ background: `${fg}10`, color: accentOnBg, borderColor: accent }}
              />
            ) : (
              <Heading
                onClick={() => editable && setEditingField("names")}
                title={editable ? "Click to edit directly" : undefined}
                className={`mt-2 leading-[1.15] tracking-tight ${
                  useSansDisplay ? "font-display font-bold" : "font-display font-semibold"
                } ${compact ? "text-2xl" : "text-3xl"} ${
                  language === "ta" ? "font-tamil" : ""
                } ${editable ? "cursor-text rounded px-1 hover:outline hover:outline-1 hover:outline-dashed" : ""}`}
                style={{ color: textFirst ? fg : accentOnBg, overflowWrap: "anywhere" }}
              >
                {displayNames || (editable ? "Click to add names" : "Celebration")}
              </Heading>
            )}

            {editable && editingField === "line" ? (
              <input
                autoFocus
                value={primaryLine}
                onChange={(e) => updatePrimaryLine(e.target.value)}
                onBlur={() => setEditingField(null)}
                onKeyDown={(e) => e.key === "Enter" && setEditingField(null)}
                placeholder="Add a short welcome line"
                className="mt-2 w-full rounded-[6px] border border-dashed px-2 py-1 text-center text-xs outline-none"
                style={{ background: `${fg}10`, color: fg, borderColor: accent }}
              />
            ) : (primaryLine || editable) && (
              <p
                onClick={() => editable && setEditingField("line")}
                title={editable ? "Click to edit welcome line" : undefined}
                className={`mt-2 text-xs leading-relaxed opacity-85 ${
                  language === "ta" ? "font-tamil" : ""
                } ${editable ? "cursor-text rounded px-1 hover:outline hover:outline-1 hover:outline-dashed" : ""}`}
              >
                {primaryLine || "Click to add a short welcome line"}
              </p>
            )}

            <CardDivider color={accentOnBg} className="my-3" />
          </header>

          {/* Compact Schedule & Venue Block */}
          <section aria-label="Event schedule" className="space-y-2">
            {ceremonies.length === 0 ? (
              editable && editingField === "ceremony" ? (
                <input
                  autoFocus
                  value=""
                  onChange={(e) => updateFirstCeremonyName(e.target.value)}
                  onBlur={() => setEditingField(null)}
                  onKeyDown={(e) => e.key === "Enter" && setEditingField(null)}
                  placeholder="Type event name (e.g. Reception)"
                  className="w-full rounded-[8px] border border-dashed px-3 py-2 text-center text-sm outline-none"
                  style={{ background: `${fg}10`, color: fg, borderColor: accent }}
                />
              ) : (
                <div
                  onClick={() => editable && setEditingField("ceremony")}
                  className={`rounded-[10px] border border-dashed px-4 py-2.5 text-center text-xs ${
                    editable ? "cursor-pointer" : ""
                  }`}
                  style={{ borderColor: `${fg}35`, color: fg }}
                >
                  {editable ? "Click to add event date & time" : "Schedule details will appear here"}
                </div>
              )
            ) : (
              ceremonies.slice(0, 3).map((cer, idx) => {
                const venue = content.venues.find((v) => v.id === cer.venueId);
                const dateParts = formatDateParts(cer.date, language);
                const cerName = pick(cer.name, language) || "Event";

                return (
                  <article
                    key={cer.id}
                    className="rounded-[10px] border px-3 py-2.5"
                    style={{
                      background: `${fg}08`,
                      borderColor: `${accent}30`,
                    }}
                  >
                    <div className="flex items-center gap-3 text-left">
                      <div
                        className="flex shrink-0 flex-col items-center justify-center rounded-[8px] px-2 py-1 text-center"
                        style={{
                          background: textFirst ? `${fg}12` : `${accent}20`,
                          border: `1px solid ${accent}45`,
                          minWidth: "2.7rem",
                        }}
                        aria-hidden="true"
                      >
                        <span className="font-display text-sm font-bold leading-none" style={{ color: fg }}>
                          {dateParts.day}
                        </span>
                        <span className="mt-0.5 text-[10px] font-semibold tracking-wider" style={{ color: fg }}>
                          {dateParts.month}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        {editable && idx === 0 && editingField === "ceremony" ? (
                          <input
                            autoFocus
                            value={pick(cer.name, language)}
                            onChange={(e) => updateFirstCeremonyName(e.target.value)}
                            onBlur={() => setEditingField(null)}
                            onKeyDown={(e) => e.key === "Enter" && setEditingField(null)}
                            className="w-full rounded border px-1.5 py-0.5 text-sm font-bold outline-none"
                            style={{ background: `${fg}10`, color: accentOnBg, borderColor: accent }}
                          />
                        ) : (
                          <h2
                            onClick={() => editable && idx === 0 && setEditingField("ceremony")}
                            className={`font-display truncate text-sm font-bold ${
                              language === "ta" ? "font-tamil" : ""
                            } ${editable && idx === 0 ? "cursor-text" : ""}`}
                            style={{ color: textFirst ? fg : accentOnBg }}
                          >
                            {cerName}
                          </h2>
                        )}
                        <p className="mt-0.5 text-xs" style={{ color: fg }}>
                          <time dateTime={cer.date}>{dateParts.full}</time> - {cer.startTime || "TBA"}
                          {cer.endTime ? ` to ${cer.endTime}` : ""}
                        </p>
                        {venue && (
                          <p className="mt-0.5 truncate text-xs" style={{ color: fg }}>
                            {pick(venue.name, language)}
                            {venue.address ? ` - ${venue.address}` : ""}
                          </p>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </section>

          {countdownNode}

          {/* Compact RSVP Action */}
          <div className="mt-4 text-center">
            {rsvpHref ? (
              <>
                <Link
                  href={rsvpHref}
                  className="inline-flex min-h-10 items-center justify-center rounded-full px-7 py-2 text-sm font-semibold shadow-sm transition-transform hover:-translate-y-0.5"
                  style={{ background: accent, color: onAccent }}
                >
                  {language === "ta" ? "பதில் அளி - RSVP" : "RSVP Now"}
                </Link>
                <p className="mt-1.5 text-xs" style={{ color: fg }}>
                  {language === "ta"
                    ? "கணக்கு தேவையில்லை"
                    : "Tap to confirm attendance - no login needed"}
                </p>
              </>
            ) : (
              <span
                className="inline-flex items-center justify-center rounded-full px-6 py-2 text-xs font-semibold"
                style={{ background: accent, color: onAccent }}
              >
                RSVP
              </span>
            )}
          </div>

          <footer
            className="mt-4 border-t pt-2.5 text-center text-[11px] font-medium tracking-wider uppercase"
            style={{ borderColor: `${fg}20`, color: fg }}
          >
            Made with InviteStudio
          </footer>
        </div>
      </article>
    </div>
  );
}
