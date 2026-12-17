"use client";

import { useState } from "react";
import Link from "next/link";
import { contrastRatio, pickTextColor } from "@/lib/contrast";
import type { InvitationContent, TemplateSummary } from "@/lib/api";
import { CardCorners, CardCrest, CardDivider, WaxSeal } from "./CardOrnament";
import { CeremonialGateOverlay, FloatingPetals } from "./CardAtmosphere";
import { CalendarActions } from "./CalendarActions";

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
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
    day: String(d.getDate()).padStart(2, "0"),
    month: d.toLocaleDateString("en-IN", { month: "short" }).toUpperCase(),
  };
}

function heritagePhotoFor(category: string): { src: string; caption: string } {
  if (category === "housewarming") {
    return { src: "/images/kolam-courtyard.jpg", caption: "Threshold Kolam & Brass Uruli" };
  }
  if (category === "birthday") {
    return { src: "/images/temple-lamps.jpg", caption: "Warm Brass Lights & Jasmine" };
  }
  return { src: "/images/mandapam-floral.jpg", caption: "Traditional Mandapam & Toranam" };
}

type SuiteCardTab = "suite" | "blessings" | "schedule" | "venue";

/**
 * Luxury multi-card digital greeting suite renderer shared by /i/[slug],
 * editor preview, and template specimens. Pure CSS + inline SVG (NFR-PERF-001).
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
  className?: string;
}) {
  const [activeCard, setActiveCard] = useState<SuiteCardTab>("suite");

  const palette =
    template?.palettes.find((p) => p.id === content.appearance.paletteId) ?? template?.palettes[0];
  const typography =
    template?.typographies.find((t) => t.id === content.appearance.typographyId) ??
    template?.typographies[0];

  const bg = textFirst ? "#fdfbf6" : (palette?.bg ?? "#fdfbf6");
  const fg = textFirst ? "#1f1a14" : (palette?.fg ?? "#1f1a14");
  const accent = textFirst ? "#1f1a14" : (palette?.accent ?? "#b4451f");
  const layout = template?.layout ?? "ceremonial";

  const accentOnBg = textFirst ? fg : pickTextColor(bg, accent, fg);
  const onAccent = textFirst ? "#fdfbf6" : bestContrastOn(accent, bg, fg);
  const useSansDisplay = typography?.display === "sans";

  const hero = content.photos.find((p) => p.role === "hero") ?? content.photos[0];
  const ceremonies = [...content.ceremonies].sort((a, b) =>
    `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`),
  );
  const heritage = heritagePhotoFor(content.category);
  const invitationTitle = pick(content.names, language) || content.title || "Celebration";

  const revealCls = animateReveal && !textFirst ? "is-card-reveal" : "";
  const categoryEyebrow =
    language === "ta"
      ? content.category === "birthday"
        ? "பிறந்தநாள் அழைப்பு"
        : content.category === "housewarming"
          ? "கிருகப் பிரவேச அழைப்பு"
          : content.category === "engagement"
            ? "நிச்சயதார்த்த அழைப்பு"
            : "திருமண அழைப்பிதழ்"
      : "You are warmly invited";

  const cardRadius =
    layout === "editorial"
      ? "rounded-[6px]"
      : layout === "minimal"
        ? "rounded-[12px]"
        : "rounded-[20px]";
  const photoShape =
    layout === "ceremonial"
      ? "rounded-t-full rounded-b-[14px] h-36 w-28"
      : layout === "editorial"
        ? "rounded-[6px] h-32 w-32"
        : "rounded-full h-32 w-32";

  const Heading = headingTag;

  const tabs: Array<{ id: SuiteCardTab; en: string; ta: string }> = [
    { id: "suite", en: "01 · Main Card", ta: "01 · அழைப்பிதழ்" },
    { id: "blessings", en: "02 · Blessings", ta: "02 · வாழ்த்து" },
    { id: "schedule", en: "03 · Ceremonies", ta: "03 · நிகழ்வுகள்" },
    { id: "venue", en: "04 · Temple & Venue", ta: "04 · இடம்" },
  ];

  return (
    <div className={`relative ${className}`}>
      {/* Stacked cardstock layers peeking behind the active invitation card */}
      {!textFirst && (
        <>
          <div
            className={`pointer-events-none absolute inset-0 translate-x-2 translate-y-2 rotate-[1.4deg] opacity-55 ${cardRadius}`}
            style={{
              background: `color-mix(in srgb, ${bg} 86%, ${accent})`,
              border: `1px solid ${accent}45`,
            }}
            aria-hidden="true"
          />
          <div
            className={`pointer-events-none absolute inset-0 -translate-x-1.5 translate-y-1.5 -rotate-[1.2deg] opacity-40 ${cardRadius}`}
            style={{
              background: `color-mix(in srgb, ${bg} 92%, ${fg})`,
              border: `1px solid ${accent}38`,
            }}
            aria-hidden="true"
          />
        </>
      )}

      <article
        className={`is-greeting-card relative overflow-hidden ${cardRadius} ${revealCls}`}
        style={{
          background: bg,
          color: fg,
          boxShadow: textFirst
            ? "none"
            : "0 24px 65px rgba(20,16,12,0.24), 0 4px 12px rgba(20,16,12,0.12)",
          border: textFirst ? `1px solid ${fg}30` : `1px solid ${accent}4d`,
        }}
      >
        {/* Parting ceremonial gates overlay on initial open (pointer-events-none) */}
        {showGate && !textFirst && (
          <CeremonialGateOverlay
            accent={accent}
            panelBg={bg === "#fdfbf6" || bg === "#f8f3e9" || bg === "#ffffff" ? "#5c1a20" : bg}
          />
        )}

        {/* Paper grain & drifting petals */}
        {!textFirst && (
          <>
            <span
              className="is-card-grain pointer-events-none absolute inset-0 opacity-45"
              aria-hidden="true"
            />
            {!compact && <FloatingPetals color={accent} secondary={fg} density="subtle" />}
          </>
        )}

        {/* Inner architectural frame tailored to template layout */}
        {!textFirst && (
          <div
            className={`pointer-events-none absolute inset-2.5 sm:inset-3.5 ${
              layout === "ceremonial"
                ? "rounded-t-[140px] rounded-b-[14px]"
                : layout === "editorial"
                  ? "rounded-[2px]"
                  : layout === "minimal"
                    ? "rounded-[8px]"
                    : "rounded-[14px]"
            }`}
            style={{
              border: `1px solid ${accent}52`,
              boxShadow:
                layout === "ceremonial"
                  ? `inset 0 0 0 3px ${bg}, inset 0 0 0 4px ${accent}2a`
                  : undefined,
            }}
            aria-hidden="true"
          />
        )}

        {!textFirst && <CardCorners layout={layout} color={accentOnBg} />}

        <div className={`relative z-10 ${compact ? "px-5 py-7 sm:px-7" : "px-6 py-10 sm:px-11 sm:py-13"}`}>
          {/* Multi-card insert switcher */}
          {!textFirst && (
            <div
              className="mb-6 flex flex-wrap items-center justify-center gap-1.5"
              role="tablist"
              aria-label="Invitation suite cards"
            >
              {tabs.map((t) => {
                const selected = activeCard === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveCard(t.id)}
                    className="rounded-full border px-3 py-1 text-[10.5px] font-medium tracking-[0.05em] transition-all"
                    style={
                      selected
                        ? { background: accent, color: onAccent, borderColor: accent }
                        : { borderColor: `${fg}2c`, color: fg, opacity: 0.85 }
                    }
                  >
                    {language === "ta" ? t.ta : t.en}
                  </button>
                );
              })}
            </div>
          )}

          {/* Animated inner card surface */}
          <div key={activeCard} className={!textFirst ? "is-card-flip" : ""}>
            {activeCard === "blessings" && !textFirst ? (
              <section className="py-2 text-center">
                <div className="mx-auto mb-5 h-36 w-52 overflow-hidden rounded-t-full rounded-b-[12px] border shadow-md" style={{ borderColor: `${accent}66` }}>
                  <img
                    src="/images/temple-lamps.jpg"
                    alt="Traditional South Indian brass Kuthuvilakku oil lamps with fresh jasmine garlands"
                    className="h-full w-full object-cover"
                  />
                </div>
                <p
                  className="text-[0.68rem] font-medium tracking-[0.26em] uppercase"
                  style={{ color: accentOnBg }}
                >
                  {language === "ta" ? "வாழ்த்து & குடும்பம்" : "Sacred Lamps & Blessings"}
                </p>
                <Heading
                  className={`mt-2.5 leading-[1.15] tracking-tight ${
                    useSansDisplay ? "font-sans font-semibold" : "font-display font-normal"
                  } ${compact ? "text-2xl sm:text-3xl" : "text-3xl sm:text-[2.4rem]"} ${
                    language === "ta" ? "font-tamil" : ""
                  }`}
                  style={{ color: accentOnBg, overflowWrap: "anywhere" }}
                >
                  {pick(content.names, language) || "Your names here"}
                </Heading>

                <p lang="ta" className="font-tamil mt-3.5 text-sm opacity-90">
                  “வாழ்க வளமுடன் · உங்கள் அன்பும் ஆசியும் என்றும் எங்களுடன் இருக்கட்டும்.”
                </p>
                <p className="mt-2 text-xs leading-relaxed opacity-80">
                  With gratitude and joy, we invite your family to share this auspicious day with ours.
                </p>

                <CardDivider color={accentOnBg} animate={animateReveal} className="my-5" />

                {content.familyLines.length > 0 ? (
                  <div
                    className="mx-auto max-w-sm space-y-2 rounded-[12px] border p-4"
                    style={{ borderColor: `${accent}35`, background: `${fg}08` }}
                  >
                    {content.familyLines.map((line, i) => {
                      const txt = pick(line, language);
                      return txt ? (
                        <p key={i} className={`text-sm ${language === "ta" ? "font-tamil" : ""}`}>
                          {txt}
                        </p>
                      ) : null;
                    })}
                  </div>
                ) : (
                  <div className="flex justify-center">
                    <WaxSeal label="✦" bg={accent} fg={onAccent} size="sm" />
                  </div>
                )}
              </section>
            ) : activeCard === "venue" && !textFirst ? (
              <section className="py-2 text-center">
                <div className="mx-auto mb-5 h-44 w-full max-w-sm overflow-hidden rounded-t-[110px] rounded-b-[12px] border shadow-md" style={{ borderColor: `${accent}66` }}>
                  <img
                    src="/images/temple-gopuram.jpg"
                    alt="South Indian Dravidian temple gopuram and stone courtyard in morning light"
                    className="h-full w-full object-cover"
                  />
                </div>
                <p
                  className="text-[0.68rem] font-medium tracking-[0.26em] uppercase"
                  style={{ color: accentOnBg }}
                >
                  {language === "ta" ? "திருமண இடம் & வழிகாட்டி" : "Temple & Venue Guide"}
                </p>
                <Heading
                  className={`mt-2 text-2xl sm:text-3xl ${
                    useSansDisplay ? "font-sans font-semibold" : "font-display font-normal"
                  }`}
                  style={{ color: accentOnBg }}
                >
                  {pick(content.names, language) || "Your names here"}
                </Heading>
                <CardDivider color={accentOnBg} className="my-5" />
                {content.venues.length === 0 ? (
                  <p className="text-sm opacity-70">Venue details will appear here once added.</p>
                ) : (
                  <div className="space-y-3 text-left">
                    {content.venues.map((v) => (
                      <div
                        key={v.id}
                        className="rounded-[12px] border p-4"
                        style={{ borderColor: `${accent}35`, background: `${fg}08` }}
                      >
                        <p className="font-display text-lg" style={{ color: accentOnBg }}>
                          {pick(v.name, language) || "Venue"}
                        </p>
                        {v.address && <p className="mt-1 text-xs opacity-85">{v.address}</p>}
                        {v.mapLink && rsvpHref && (
                          <a
                            href={v.mapLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-3 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium"
                            style={{ background: accent, color: onAccent }}
                          >
                            {language === "ta" ? "வழிகாட்டி ↗" : "Open in Google Maps ↗"}
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            ) : (
              <>
                {activeCard === "suite" && (
                  <header className="is-card-stagger-1 text-center">
                    {!textFirst && (
                      <div className="mb-4 flex justify-center" style={{ color: accentOnBg }}>
                        <div className="is-foil-shine relative overflow-hidden rounded-full px-3 py-1">
                          <CardCrest
                            layout={layout}
                            category={content.category}
                            templateId={template?.id}
                            className={`${compact ? "h-10 w-16" : "h-12 w-20"} ${
                              animateReveal ? "is-kolam-draw" : ""
                            }`}
                          />
                        </div>
                      </div>
                    )}

                    {/* Hero photo or subtle arched heritage cameo */}
                    {!textFirst && (
                      <div className="mb-5 flex justify-center">
                        {hero ? (
                          <img
                            src={hero.storageKey ? `/api/media/${hero.storageKey}` : ""}
                            alt=""
                            className={`${photoShape} object-cover shadow-lg`}
                            style={{ border: `2px solid ${accent}` }}
                          />
                        ) : !compact ? (
                          <div
                            className="h-28 w-44 overflow-hidden rounded-t-full rounded-b-[10px] border shadow-md"
                            style={{ borderColor: `${accent}66` }}
                          >
                            <img
                              src={heritage.src}
                              alt={heritage.caption}
                              className="h-full w-full object-cover"
                            />
                          </div>
                        ) : null}
                      </div>
                    )}

                    <p
                      className={`text-[0.68rem] font-medium tracking-[0.26em] uppercase ${
                        language === "ta" ? "font-tamil tracking-[0.06em]" : ""
                      }`}
                      style={{ color: accentOnBg, opacity: 0.92 }}
                    >
                      {categoryEyebrow}
                    </p>

                    <Heading
                      className={`mt-3 leading-[1.15] tracking-tight ${
                        useSansDisplay ? "font-sans font-semibold" : "font-display font-normal"
                      } ${compact ? "text-2xl sm:text-3xl" : "text-3xl sm:text-[2.7rem]"} ${
                        language === "ta" ? "font-tamil" : ""
                      }`}
                      style={{ color: textFirst ? fg : accentOnBg, overflowWrap: "anywhere" }}
                    >
                      {pick(content.names, language) || "Your names here"}
                    </Heading>

                    {content.familyLines.length > 0 && (
                      <div className="mt-3 space-y-1">
                        {content.familyLines.map((line, i) => {
                          const txt = pick(line, language);
                          if (!txt) return null;
                          return (
                            <p
                              key={i}
                              className={`text-xs sm:text-sm opacity-85 ${
                                language === "ta" ? "font-tamil" : ""
                              }`}
                            >
                              {txt}
                            </p>
                          );
                        })}
                      </div>
                    )}

                    <CardDivider
                      color={accentOnBg}
                      animate={animateReveal && !textFirst}
                      className="my-6"
                    />
                  </header>
                )}

                {activeCard === "schedule" && !textFirst && (
                  <header className="mb-6 text-center">
                    <p
                      className="text-[0.68rem] font-medium tracking-[0.26em] uppercase"
                      style={{ color: accentOnBg }}
                    >
                      {language === "ta" ? "நிகழ்வு நிரல்" : "Ceremony & Calendar Pass"}
                    </p>
                    <Heading
                      className={`mt-2 text-2xl ${
                        useSansDisplay ? "font-sans font-semibold" : "font-display font-normal"
                      }`}
                      style={{ color: accentOnBg }}
                    >
                      {pick(content.names, language) || "Your names here"}
                    </Heading>
                    <CardDivider color={accentOnBg} className="mt-4" />
                  </header>
                )}

                {/* Ceremonies & Venues */}
                <section
                  aria-label="Event schedule"
                  className={`is-card-stagger-2 relative ${compact ? "space-y-3" : "space-y-4"}`}
                >
                  {ceremonies.length === 0 && (
                    <p className="py-4 text-center text-sm opacity-65">Add ceremonies to see them here</p>
                  )}
                  {ceremonies.map((cer) => {
                    const venue = content.venues.find((v) => v.id === cer.venueId);
                    const dateParts = formatDateParts(cer.date, language);
                    const cerName = pick(cer.name, language) || "Ceremony";
                    const locationStr = venue
                      ? `${pick(venue.name, language)}${venue.address ? `, ${venue.address}` : ""}`
                      : "";

                    return (
                      <article
                        key={cer.id}
                        className={`relative transition-transform duration-300 ${
                          layout === "minimal"
                            ? "border-b pb-4 last:border-b-0"
                            : "rounded-[12px] p-4 sm:p-5 hover:-translate-y-0.5"
                        }`}
                        style={{
                          background: layout === "minimal" ? "transparent" : `${fg}0b`,
                          borderColor: layout === "minimal" ? `${fg}22` : `${accent}2c`,
                          borderWidth: layout === "minimal" ? undefined : "1px",
                          borderStyle: layout === "minimal" ? undefined : "solid",
                        }}
                      >
                        <div className="flex items-start gap-3.5 text-left">
                          <div
                            className="flex shrink-0 flex-col items-center justify-center rounded-[8px] px-2.5 py-1.5 text-center"
                            style={{
                              background: textFirst ? `${fg}12` : `${accent}1f`,
                              border: `1px solid ${accent}42`,
                              minWidth: "3.15rem",
                            }}
                            aria-hidden="true"
                          >
                            <span
                              className="font-display text-lg leading-none"
                              style={{ color: accentOnBg }}
                            >
                              {dateParts.day}
                            </span>
                            <span className="mt-0.5 text-[0.55rem] font-medium tracking-[0.14em] opacity-85">
                              {dateParts.month}
                            </span>
                          </div>

                          <div className="min-w-0 flex-1">
                            <h2
                              className={`font-display ${compact ? "text-base" : "text-lg sm:text-xl"} ${
                                language === "ta" ? "font-tamil" : ""
                              }`}
                              style={{ color: textFirst ? fg : accentOnBg }}
                            >
                              {cerName}
                            </h2>
                            <p className="mt-1 text-xs sm:text-sm opacity-90">
                              <time dateTime={cer.date}>{dateParts.full}</time>
                            </p>
                            <p className="mt-0.5 text-xs opacity-75">
                              {cer.startTime || "TBA"}
                              {cer.endsNextDay
                                ? " (ends next day)"
                                : cer.endTime
                                  ? ` – ${cer.endTime}`
                                  : ""}{" "}
                              IST
                            </p>

                            {venue && (
                              <div className="mt-3 border-t pt-2.5" style={{ borderColor: `${fg}18` }}>
                                <p className="text-xs font-semibold sm:text-sm">
                                  {pick(venue.name, language)}
                                </p>
                                {venue.address && (
                                  <p className="mt-0.5 text-xs opacity-75">{venue.address}</p>
                                )}
                                {venue.mapLink && rsvpHref && (
                                  <a
                                    href={venue.mapLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="mt-2.5 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-transform hover:-translate-y-0.5"
                                    style={{ background: accent, color: onAccent }}
                                  >
                                    {language === "ta" ? "வழிகாட்டி ↗" : "Open in Maps ↗"}
                                  </a>
                                )}
                              </div>
                            )}

                            {/* Add to Calendar (.ics + Google Calendar) for guests */}
                            {rsvpHref && !textFirst && (
                              <CalendarActions
                                title={invitationTitle}
                                ceremonyName={cerName}
                                date={cer.date}
                                startTime={cer.startTime}
                                endTime={cer.endTime}
                                endsNextDay={cer.endsNextDay}
                                location={locationStr}
                                accent={accentOnBg}
                                fg={fg}
                                language={language}
                              />
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </section>
              </>
            )}
          </div>

          {/* Optional live countdown */}
          {countdownNode}

          {/* RSVP Call to action */}
          <section className="is-card-stagger-3 mt-7 text-center">
            {rsvpHref ? (
              <>
                <Link
                  href={rsvpHref}
                  className="is-foil-shine relative inline-flex min-h-12 items-center justify-center overflow-hidden rounded-full px-10 py-3 text-base font-medium shadow-md transition-transform duration-200 hover:-translate-y-0.5"
                  style={{ background: accent, color: onAccent }}
                >
                  <span className="relative z-10">
                    {language === "ta" ? "பதில் அளி · RSVP" : "RSVP Now"}
                  </span>
                </Link>
                <p className="mt-3 text-xs opacity-75">
                  {language === "ta"
                    ? "கணக்கு தேவையில்லை — விருந்தினர் விவரங்கள் மட்டும் போதும்"
                    : "No account needed — just your name and who's coming."}
                </p>
              </>
            ) : (
              <span
                className="inline-flex items-center justify-center rounded-full px-7 py-2 text-xs font-medium shadow-sm"
                style={{ background: accent, color: onAccent }}
              >
                {language === "ta" ? "பதில் அளி · RSVP" : "RSVP"}
              </span>
            )}
          </section>

          {/* Subtle colophon */}
          <footer
            className="mt-8 border-t pt-4 text-center text-[0.65rem] tracking-[0.12em] uppercase opacity-65"
            style={{ borderColor: `${fg}22` }}
          >
            Made with InviteStudio
          </footer>
        </div>
      </article>
    </div>
  );
}
