import { pickTextColor } from "@/lib/contrast";
import type { TemplateSummary } from "@/lib/api";
import { CardCorners, CardCrest, CardDivider } from "./CardOrnament";

const SAMPLE_TITLES: Record<string, { en: string; ta: string; sub: string; date: string }> = {
  wedding: {
    en: "Karthik & Priya",
    ta: "கார்த்திக் & பிரியா",
    sub: "Muhurtham · Chennai",
    date: "10 FEB",
  },
  engagement: {
    en: "Arjun & Meera",
    ta: "அர்ஜுன் & மீரா",
    sub: "Nichayathartham",
    date: "24 MAR",
  },
  birthday: {
    en: "A little joy",
    ta: "பிறந்தநாள் விழா",
    sub: "Celebration & Dinner",
    date: "14 APR",
  },
  housewarming: {
    en: "A new home",
    ta: "கிருகப் பிரவேசம்",
    sub: "Gruhapravesam",
    date: "02 MAY",
  },
};

/**
 * Miniature greeting card specimen rendered on template cards and showcases.
 * Reflects the template's real architectural silhouette (ceremonial arch,
 * editorial split, minimal vellum, festive canopy), palette and bilingual voice.
 */
export function TemplateCardArt({
  template,
  paletteIndex = 0,
  heightClass = "h-60",
}: {
  template: TemplateSummary;
  paletteIndex?: number;
  heightClass?: string;
}) {
  const palette = template.palettes[paletteIndex] ?? template.palettes[0]!;
  const accentOnBg = pickTextColor(palette.bg, palette.accent, palette.fg);
  const sample = SAMPLE_TITLES[template.category] ?? SAMPLE_TITLES.wedding!;
  const useSans = template.typographies[0]?.display === "sans";

  const innerFrameShape =
    template.layout === "ceremonial"
      ? "rounded-t-[86px] rounded-b-[8px]"
      : template.layout === "editorial"
        ? "rounded-[2px]"
        : template.layout === "festive"
          ? "rounded-[14px]"
          : "rounded-[6px]";

  return (
    <div
      className={`template-art is-foil-shine relative flex ${heightClass} w-full flex-col items-center justify-center overflow-hidden rounded-[12px] p-5 text-center transition-colors duration-500`}
      style={{
        background: palette.bg,
        color: palette.fg,
        border: `1px solid ${palette.accent}45`,
      }}
    >
      {/* Subtle paper texture & layout-specific inner frame */}
      <span
        className="is-card-grain pointer-events-none absolute inset-0 opacity-40"
        aria-hidden="true"
      />
      <span
        className={`pointer-events-none absolute inset-2.5 ${innerFrameShape}`}
        style={{
          border:
            template.layout === "festive"
              ? `1px dashed ${palette.accent}72`
              : `1px solid ${palette.accent}5a`,
          boxShadow:
            template.layout === "ceremonial"
              ? `inset 0 0 0 3px ${palette.bg}, inset 0 0 0 4px ${palette.accent}2e`
              : undefined,
        }}
        aria-hidden="true"
      />
      <CardCorners layout={template.layout} color={accentOnBg} />

      <div className="relative z-10 flex flex-col items-center transition-transform duration-500 group-hover:scale-[1.04]">
        <div className="mb-2" style={{ color: accentOnBg }}>
          <CardCrest
            layout={template.layout}
            category={template.category}
            templateId={template.id}
            className="h-7 w-12"
          />
        </div>

        <p
          className="text-[0.55rem] tracking-[0.25em] uppercase opacity-75"
          style={{ color: palette.fg }}
        >
          {sample.date} · {sample.sub}
        </p>

        <p
          className={`mt-2 text-xl leading-tight transition-colors duration-500 ${
            useSans ? "font-sans font-semibold" : "font-display"
          }`}
          style={{ color: accentOnBg }}
        >
          {sample.en}
        </p>

        <p
          lang="ta"
          className="font-tamil mt-1 text-[0.72rem] opacity-85"
          style={{ color: palette.fg }}
        >
          {sample.ta}
        </p>

        <CardDivider color={accentOnBg} className="mt-2.5 scale-75" />
      </div>
    </div>
  );
}
