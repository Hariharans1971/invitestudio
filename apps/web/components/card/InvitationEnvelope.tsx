"use client";

import { useState } from "react";
import { pickTextColor } from "@/lib/contrast";
import type { InvitationContent, TemplateSummary } from "@/lib/api";
import { WaxSeal } from "./CardOrnament";
import { bestContrastOn } from "./GreetingCard";

function initialsFrom(names: string): string {
  const parts = names
    .split(/[&+·,]/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0]![0] ?? ""}-${parts[1]![0] ?? ""}`.toUpperCase();
  }
  return (names.trim()[0] ?? "IS").toUpperCase();
}

/**
 * Clean, modern sealed envelope preview without decorative temple stamps or falling petals.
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
  const cardBg = palette?.bg ?? "#520d40";
  const cardFg = palette?.fg ?? "#ffffff";
  const accent = palette?.accent ?? "#fbbf24";
  const cardAccentText = pickTextColor(cardBg, accent, cardFg);

  const displayNames =
    (language === "ta" ? content.names.ta || content.names.en : content.names.en || content.names.ta) ||
    content.title || "You’re invited";
  const mark = initialsFrom(content.names.en || "InviteStudio");

  function handleTrigger() {
    if (unsealing) return;
    setUnsealing(true);
    onOpen();
  }

  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden ${
        compact ? "py-5" : "px-4 py-10"
      }`}
    >
      <button
        type="button"
        onClick={handleTrigger}
        className={`is-guest-envelope group relative z-10 flex flex-col items-center focus-visible:outline-2 focus-visible:outline-offset-8 ${
          unsealing ? "is-unsealing" : ""
        }`}
      >
        <div
          className={`relative flex items-center justify-center transition-transform duration-500 group-hover:-translate-y-2 ${
            compact ? "h-[220px] w-[260px] max-w-full" : "h-[270px] w-[min(86vw,310px)] sm:h-[300px] sm:w-[340px]"
          }`}
          aria-hidden="true"
        >
          {/* Fanned layered card depth animation (reacts smoothly on hover & tap) */}
          <div
            className="is-foil-shine absolute inset-3 -rotate-6 rounded-[18px] transition-transform duration-500 group-hover:-rotate-12 group-hover:-translate-x-4"
            style={{
              background: accent,
              opacity: 0.28,
            }}
          />
          <div
            className="absolute inset-2 rotate-3 rounded-[18px] border transition-transform duration-500 group-hover:rotate-6 group-hover:translate-x-4"
            style={{
              background: "#ffffff",
              borderColor: `${accent}55`,
              boxShadow: "0 14px 32px rgba(15, 23, 42, 0.1)",
            }}
          />
          {/* Front jewel card with ribbon band */}
          <div
            className="is-env-card is-foil-shine relative flex h-full w-full flex-col items-center justify-between overflow-hidden rounded-[20px] px-6 py-7 text-center shadow-2xl transition-transform duration-500 group-hover:scale-[1.03]"
            style={{
              background: cardBg,
              color: cardFg,
              border: `1.5px solid ${accent}80`,
            }}
          >
            <div style={{ color: cardAccentText }}>
              <span className="block h-1 w-12 rounded-full" style={{background:cardFg}}/>
            </div>

            <div>
              <p className="text-[11px] font-semibold tracking-[0.2em] uppercase" style={{ color: cardAccentText }}>
                {language === "ta" ? "அன்புடன் அழைக்கிறோம்" : "You are invited"}
              </p>
              <p
                className={`font-display mt-2 break-words font-bold leading-tight ${
                  compact ? "text-xl" : "text-2xl sm:text-3xl"
                } ${language === "ta" ? "font-tamil" : ""}`}
                style={{ color: cardFg }}
              >
                {displayNames}
              </p>
            </div>

            <div className="transition-transform duration-300 group-hover:scale-110">
              <WaxSeal label={mark} bg="#ffffff" fg="#0f172a" size={compact ? "sm" : "lg"} />
            </div>
          </div>
        </div>

        <span
          className="relative mt-6 inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-2.5 text-xs font-semibold tracking-[0.14em] text-slate-900 uppercase shadow-sm transition-all duration-200 group-hover:border-[var(--is-color-terracotta-600)] group-hover:bg-[var(--is-color-terracotta-600)] group-hover:text-white"
        >
          <span className="sr-only">Open invitation envelope - </span>
          <span>{language === "ta" ? "திறக்க தட்டவும்" : "Tap to open card"}</span>
          <span aria-hidden="true">→</span>
        </span>
      </button>
    </div>
  );
}
