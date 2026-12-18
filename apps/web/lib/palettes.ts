import type { TemplateSummary } from "@/lib/api";

const CATEGORY_DEFAULT_PALETTES: Record<
  string,
  { id: string; name: string; bg: string; fg: string; accent: string }
> = {
  wedding: { id: "default", name: "Royal Sapphire & Gold", bg: "#1e3a8a", fg: "#ffffff", accent: "#fbbf24" },
  engagement: { id: "default", name: "Rose Blush & Berry", bg: "#fff1f2", fg: "#881337", accent: "#be123c" },
  birthday: { id: "default", name: "Electric Violet & Sun", bg: "#4c1d95", fg: "#ffffff", accent: "#fde047" },
  housewarming: { id: "default", name: "Sage Botanical & Forest", bg: "#f0fdf4", fg: "#14532d", accent: "#15803d" },
  anniversary: { id: "default", name: "Ocean Teal & Sun", bg: "#0f766e", fg: "#ffffff", accent: "#fef08a" },
};

export const DESIGNER_PALETTES = [
  { id: "sapphire", name: "Royal Sapphire & Gold", bg: "#1e3a8a", fg: "#ffffff", accent: "#fbbf24" },
  { id: "emerald", name: "Emerald & Mint", bg: "#064e3b", fg: "#ffffff", accent: "#6ee7b7" },
  { id: "blush", name: "Blush Rose & Berry", bg: "#fff1f2", fg: "#881337", accent: "#be123c" },
  { id: "lavender", name: "Lavender & Plum", bg: "#f5f3ff", fg: "#3b0764", accent: "#6d28d9" },
  { id: "coral", name: "Sunset Coral", bg: "#fff7ed", fg: "#7c2d12", accent: "#c2410c" },
  { id: "sage", name: "Sage Botanical", bg: "#f0fdf4", fg: "#14532d", accent: "#15803d" },
  { id: "teal", name: "Ocean Teal & Sun", bg: "#0f766e", fg: "#ffffff", accent: "#fef08a" },
  { id: "indigo", name: "Midnight Indigo", bg: "#1e1b4b", fg: "#ffffff", accent: "#a5b4fc" },
  { id: "crisp", name: "Crisp White & Cobalt", bg: "#ffffff", fg: "#0f172a", accent: "#2563eb" },
] as const;

const LEGACY_BGS = new Set(["#5c1a20", "#1f1a14", "#14100c", "#2e271d", "#fdfbf6", "#f8f3e9", "#b4451f"]);

/** Ensures every template carries vivid multi-color WCAG AA palettes regardless of API cache/version. */
export function enrichTemplatePalettes(template: TemplateSummary): TemplateSummary {
  const firstBg = template.palettes[0]?.bg.toLowerCase() ?? "";
  const primary = LEGACY_BGS.has(firstBg)
    ? CATEGORY_DEFAULT_PALETTES[template.category] ?? {
        id: "default",
        name: "Royal Sapphire & Gold",
        bg: "#1e3a8a",
        fg: "#ffffff",
        accent: "#fbbf24",
      }
    : template.palettes[0]!;

  const out = [primary];
  const seenBg = new Set([primary.bg.toLowerCase()]);
  const seenId = new Set([primary.id]);

  for (const p of [...template.palettes.slice(1), ...DESIGNER_PALETTES]) {
    if (out.length >= 6) break;
    if (LEGACY_BGS.has(p.bg.toLowerCase())) continue;
    if (!seenBg.has(p.bg.toLowerCase()) && !seenId.has(p.id)) {
      out.push(p);
      seenBg.add(p.bg.toLowerCase());
      seenId.add(p.id);
    }
  }
  return { ...template, palettes: out };
}
