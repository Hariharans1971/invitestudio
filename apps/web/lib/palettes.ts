import type { TemplateSummary } from "@/lib/api";
import { colors,design,styles } from "./press";
export const DESIGNER_PALETTES=["default","blush","coral","sage","teal","crimson","peach","obsidian"].map(key=>colors("wedding-01",key));
export function enrichTemplatePalettes(t:TemplateSummary):TemplateSummary {
  const title=t.category.replaceAll("-"," ");
  return {...t,name:styles[design(t.id)]+" - "+title,description:"Edit the text and colours for your "+title+" invitation",
    palettes:DESIGNER_PALETTES.map(p=>colors(t.id,p.id))};
}
