import type { TemplateSummary } from "@/lib/api";

const CATEGORY_DEFAULT_PALETTES: Record<
  string,
  { id: string; name: string; bg: string; fg: string; accent: string }
> = {
  wedding: { id: "default", name: "Forest Emerald & Gold", bg: "#0f3d2e", fg: "#ffffff", accent: "#e5c158" },
  engagement: { id: "default", name: "Rose Blush & Berry", bg: "#fff1f2", fg: "#881337", accent: "#be123c" },
  birthday: { id: "default", name: "Festive Coral & Warm Ivory", bg: "#b84a27", fg: "#ffffff", accent: "#fef08a" },
  housewarming: { id: "default", name: "Botanical Sage & Forest", bg: "#f2f6f0", fg: "#1b3b2b", accent: "#166534" },
  anniversary: { id: "default", name: "Peacock Teal & Sunburst", bg: "#0d5c63", fg: "#ffffff", accent: "#fde047" },
};

export const DESIGNER_PALETTES = [
  { id: "emerald", name: "Forest Emerald & Gold", bg: "#0f3d2e", fg: "#ffffff", accent: "#e5c158" },
  { id: "blush", name: "Blush Rose & Berry", bg: "#fff1f2", fg: "#881337", accent: "#be123c" },
  { id: "coral", name: "Terracotta Coral", bg: "#b84a27", fg: "#ffffff", accent: "#fef08a" },
  { id: "sage", name: "Botanical Sage", bg: "#f2f6f0", fg: "#1b3b2b", accent: "#166534" },
  { id: "teal", name: "Ocean Teal & Sun", bg: "#0d5c63", fg: "#ffffff", accent: "#fde047" },
  { id: "crimson", name: "Garnet & Brass", bg: "#7f1d1d", fg: "#ffffff", accent: "#fde68a" },
  { id: "peach", name: "Warm Peach & Clay", bg: "#fff7ed", fg: "#7c2d12", accent: "#c2410c" },
  { id: "obsidian", name: "Obsidian & Brass", bg: "#141413", fg: "#ffffff", accent: "#e5b84b" },
  { id: "alabaster", name: "Alabaster & Emerald", bg: "#ffffff", fg: "#111111", accent: "#0f5132" },
] as const;

const LEGACY_OR_AI_BGS = new Set([
  "#5c1a20",
  "#1f1a14",
  "#14100c",
  "#2e271d",
  "#fdfbf6",
  "#f8f3e9",
  "#b4451f",
  "#1e3a8a",
  "#4c1d95",
  "#1e1b4b",
]);

/** Ensures every template carries vivid stationery-house multi-color WCAG AA palettes. */
export function enrichTemplatePalettes(template: TemplateSummary): TemplateSummary {
  const firstBg = template.palettes[0]?.bg.toLowerCase() ?? "";
  const primary = LEGACY_OR_AI_BGS.has(firstBg)
    ? CATEGORY_DEFAULT_PALETTES[template.category] ?? {
        id: "default",
        name: "Forest Emerald & Gold",
        bg: "#0f3d2e",
        fg: "#ffffff",
        accent: "#e5c158",
      }
    : template.palettes[0]!;

  const out = [primary];
  const seenBg = new Set([primary.bg.toLowerCase()]);
  const seenId = new Set([primary.id]);

  for (const p of [...template.palettes.slice(1), ...DESIGNER_PALETTES]) {
    if (out.length >= 6) break;
    if (LEGACY_OR_AI_BGS.has(p.bg.toLowerCase())) continue;
    if (!seenBg.has(p.bg.toLowerCase()) && !seenId.has(p.id)) {
      out.push(p);
      seenBg.add(p.bg.toLowerCase());
      seenId.add(p.id);
    }
  }
  return { ...template, palettes: out };
}
