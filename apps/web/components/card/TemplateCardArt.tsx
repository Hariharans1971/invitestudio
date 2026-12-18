import { pickTextColor } from "@/lib/contrast";
import type { TemplateSummary } from "@/lib/api";
import { CardCorners, CardCrest, CardDivider } from "./CardOrnament";

const SAMPLE_TITLES: Record<string, { title: string; sub: string; date: string }> = {
  wedding: {
    title: "Maya & Liam",
    sub: "Glasshouse Pavilion",
    date: "14 NOV",
  },
  engagement: {
    title: "Nikhil & Sara",
    sub: "Skyline Terrace",
    date: "24 MAR",
  },
  birthday: {
    title: "Aria turns 5",
    sub: "Garden Loft",
    date: "14 APR",
  },
  housewarming: {
    title: "The Rao Family",
    sub: "Open House",
    date: "02 MAY",
  },
  anniversary: {
    title: "25th Anniversary",
    sub: "Grand Ballroom",
    date: "18 JUN",
  },
};

/**
 * Miniature compact card specimen rendered on template grids and showcases.
 */
export function TemplateCardArt({
  template,
  paletteIndex = 0,
  heightClass = "h-56",
}: {
  template: TemplateSummary;
  paletteIndex?: number;
  heightClass?: string;
}) {
  const palette = template.palettes[paletteIndex] ?? template.palettes[0]!;
  const fgOnBg = pickTextColor(palette.bg, palette.fg, "#ffffff");
  const accentOnBg = pickTextColor(palette.bg, palette.accent, fgOnBg);
  const sample = SAMPLE_TITLES[template.category] ?? {
    title: template.name,
    sub: template.category.replace("-", " "),
    date: "EVENT",
  };

  return (
    <div
      className={`template-art relative flex ${heightClass} w-full flex-col items-center justify-center overflow-hidden rounded-[12px] p-5 text-center transition-colors duration-300`}
      style={{
        background: palette.bg,
        color: palette.fg,
        border: `1px solid ${palette.accent}50`,
      }}
    >
      <span
        className="pointer-events-none absolute inset-2.5 rounded-[8px]"
        style={{ border: `1px solid ${palette.accent}45` }}
        aria-hidden="true"
      />
      <CardCorners layout={template.layout} color={accentOnBg} />

      <div className="relative z-10 flex flex-col items-center">
        <div className="mb-2" style={{ color: accentOnBg }}>
          <CardCrest layout={template.layout} className="h-5 w-16" />
        </div>

        <p
          className="text-[10px] font-semibold tracking-[0.18em] uppercase"
          style={{ color: fgOnBg }}
        >
          {sample.date} - {sample.sub}
        </p>

        <p
          className="font-display mt-2 text-xl font-bold leading-tight"
          style={{ color: accentOnBg }}
        >
          {sample.title}
        </p>

        <CardDivider color={accentOnBg} className="mt-3 scale-90" />
      </div>
    </div>
  );
}
