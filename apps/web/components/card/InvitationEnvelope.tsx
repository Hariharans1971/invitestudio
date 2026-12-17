"use client";

import { useState } from "react";
import { pickTextColor } from "@/lib/contrast";
import type { InvitationContent, TemplateSummary } from "@/lib/api";
import { CardCrest, WaxSeal } from "./CardOrnament";
import { FloatingPetals } from "./CardAtmosphere";
import { bestContrastOn } from "./GreetingCard";

function initialsFrom(names: string): string {
  const parts = names
    .split(/[&+·,]/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0]![0] ?? ""}·${parts[1]![0] ?? ""}`.toUpperCase();
  }
  return (names.trim()[0] ?? "✦").toUpperCase();
}

/**
 * Luxury sealed greeting card folio & ribbon envelope with patterned liner,
 * temple postage stamp, postmark, and satin sash. Pure CSS/SVG (NFR-PERF-001).
 */
export function InvitationEnvelope({
  content,
  template,
  language = "en",
  onOpen,
  compact = false,
}: {
  content: InvitationContent;
  template: TemplateSummary | null;
  language?: "en" | "ta";
  onOpen: () => void;
  compact?: boolean;
}) {
  const [unsealing, setUnsealing] = useState(false);

  const palette =
    template?.palettes.find((p) => p.id === content.appearance.paletteId) ?? template?.palettes[0];
  const bg = palette?.bg ?? "#5c1a20";
  const fg = palette?.fg ?? "#fdfbf6";
  const accent = palette?.accent ?? "#c99a3c";

  const isDarkPalette =
    bg.toLowerCase() === "#14100c" ||
    bg.toLowerCase() === "#1f1a14" ||
    bg.toLowerCase() === "#2e271d" ||
    bg.toLowerCase() === "#5c1a20" ||
    bg.toLowerCase() === "#7a222a" ||
    bg.toLowerCase() === "#b4451f";
  const envelopeBg = isDarkPalette ? bg : "#5c1a20";
  const envelopePocket = isDarkPalette ? `color-mix(in srgb, ${bg} 82%, white)` : "#722027";
  const envelopeFlap = isDarkPalette ? `color-mix(in srgb, ${bg} 92%, black)` : "#4e151a";
  const letterBg = "#fdfbf6";
  const letterFg = "#1f1a14";
  const letterAccent = pickTextColor(letterBg, accent, "#5c1a20");
  const sealBg = accent;
  const sealFg = bestContrastOn(sealBg, "#1f1a14", "#fdfbf6");
  const promptFg = pickTextColor(bg, fg, isDarkPalette ? "#fdfbf6" : "#1f1a14");

  const displayNames =
    (language === "ta" ? content.names.ta || content.names.en : content.names.en || content.names.ta) ||
    "Karthik & Priya";
  const mark = initialsFrom(content.names.en || "Invite Studio");

  function handleTrigger() {
    if (unsealing) return;
    setUnsealing(true);
    onOpen();
  }

  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden ${
        compact ? "py-6" : "min-h-[78vh] px-4 py-10"
      }`}
    >
      {!compact && <FloatingPetals color={accent} secondary={fg} density="normal" />}

      <button
        type="button"
        onClick={handleTrigger}
        className={`is-guest-envelope group relative z-10 flex flex-col items-center focus-visible:outline-2 focus-visible:outline-offset-8 ${
          unsealing ? "is-unsealing" : ""
        }`}
      >
        {/* Ambient luxury envelope stage */}
        <div
          className={`is-env-shell is-float-idle relative overflow-visible transition-transform duration-500 group-hover:-translate-y-2 ${
            compact ? "h-[205px] w-[280px] max-w-full" : "h-[240px] w-[min(86vw,336px)] sm:h-[282px] sm:w-[404px]"
          }`}
          style={{ perspective: "1200px" }}
          aria-hidden="true"
        >
          {/* Envelope back with patterned silk kolam liner */}
          <div
            className="absolute inset-0 overflow-hidden rounded-[14px]"
            style={{
              background: envelopeBg,
              boxShadow: "0 28px 65px rgba(20,16,12,0.34), 0 8px 20px rgba(20,16,12,0.18)",
              border: `1px solid ${accent}58`,
            }}
          >
            <div
              className="kolam-dots pointer-events-none absolute inset-1.5 rounded-[10px] opacity-35"
              style={{ border: `1px solid ${accent}44` }}
            />
          </div>

          {/* Peeking greeting card */}
          <div
            className="is-env-card absolute inset-x-4 top-2.5 bottom-4 flex flex-col items-center justify-start rounded-[10px] px-4 pt-4 text-center transition-transform duration-700"
            style={{
              background: letterBg,
              color: letterFg,
              border: `1px solid ${accent}99`,
              boxShadow: "0 6px 20px rgba(20,16,12,0.14)",
            }}
          >
            <div style={{ color: letterAccent }}>
              <CardCrest
                layout={template?.layout ?? "ceremonial"}
                category={content.category}
                templateId={template?.id}
                className="h-7 w-12"
              />
            </div>
            <p className="mt-1.5 text-[0.55rem] tracking-[0.26em] uppercase opacity-70">
              {language === "ta" ? "அன்புடன் அழைக்கிறோம்" : "You are invited"}
            </p>
            <p
              className={`font-display mt-1.5 max-w-full truncate ${
                compact ? "text-lg" : "text-xl sm:text-2xl"
              } ${language === "ta" ? "font-tamil" : ""}`}
              style={{ color: letterAccent }}
            >
              {displayNames}
            </p>
          </div>

          {/* Front pocket */}
          <div
            className="pointer-events-none absolute inset-0 rounded-[14px]"
            style={{
              background: envelopePocket,
              clipPath: "polygon(0 0, 50% 48%, 100% 0, 100% 100%, 0 100%)",
              borderBottom: `1px solid ${accent}50`,
            }}
          />

          {/* Vintage South Indian temple postage stamp & postmark on pocket */}
          {!compact && (
            <div className="pointer-events-none absolute right-3.5 bottom-3.5 flex items-center gap-1.5 opacity-80">
              <svg className="h-9 w-9" viewBox="0 0 44 44" fill="none" style={{ color: accent }}>
                <circle cx="22" cy="22" r="17" stroke="currentColor" strokeWidth="0.9" strokeDasharray="3 2" />
                <text x="22" y="20" textAnchor="middle" fill="currentColor" fontSize="5" letterSpacing="1">
                  CHENNAI
                </text>
                <text x="22" y="27" textAnchor="middle" fill="currentColor" fontSize="5" letterSpacing="1">
                  2027
                </text>
              </svg>
              <div
                className="h-11 w-9 overflow-hidden rounded-[2px] border border-dashed p-0.5 shadow-sm"
                style={{ borderColor: accent, background: "#fdfbf6" }}
              >
                <img
                  src="/images/temple-gopuram.jpg"
                  alt=""
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          )}

          {/* Satin vertical ribbon sash */}
          <div
            className="pointer-events-none absolute inset-y-0 left-1/2 w-5 -translate-x-1/2 opacity-25"
            style={{
              background: `linear-gradient(90deg, transparent, ${accent}, transparent)`,
            }}
          />

          {/* Gold trim along pocket fold */}
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full"
            viewBox="0 0 100 68"
            preserveAspectRatio="none"
          >
            <polyline
              points="0,0 50,33 100,0"
              fill="none"
              stroke={accent}
              strokeOpacity="0.6"
              strokeWidth="0.7"
            />
          </svg>

          {/* Hinged top flap with gold sheen */}
          <div
            className="is-env-flap is-foil-shine pointer-events-none absolute inset-x-0 top-0 h-[56%] origin-top overflow-hidden rounded-t-[14px] transition-transform duration-700"
            style={{
              background: envelopeFlap,
              clipPath: "polygon(0 0, 100% 0, 50% 100%)",
              backfaceVisibility: "hidden",
              filter: "drop-shadow(0 8px 14px rgba(0,0,0,0.24))",
            }}
          />

          {/* Pulsing Wax seal */}
          <div className="is-env-seal absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 transition-all duration-300 group-hover:scale-108">
            <WaxSeal label={mark} bg={sealBg} fg={sealFg} size={compact ? "sm" : "lg"} />
          </div>
        </div>

        {/* Invitation prompt */}
        <span
          className="is-foil-shine relative mt-8 inline-flex items-center gap-2.5 overflow-hidden rounded-full border px-6 py-2.5 text-xs font-medium tracking-[0.16em] uppercase transition-all duration-300 group-hover:px-7"
          style={{
            color: promptFg,
            borderColor: `${promptFg}45`,
            background: `${promptFg}10`,
          }}
        >
          <span className="sr-only">Open invitation envelope · </span>
          <span>{language === "ta" ? "திறக்க தட்டவும்" : "Break the seal"}</span>
          <span aria-hidden="true">↗</span>
        </span>
      </button>
    </div>
  );
}
