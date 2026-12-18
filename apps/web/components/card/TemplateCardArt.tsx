import type {TemplateSummary} from "@/lib/api";
import {Specimen} from "../PressLibrary";
export function TemplateCardArt({template,paletteIndex=0,heightClass="h-56"}:{template:TemplateSummary;paletteIndex?:number;heightClass?:string}){
  return <div className={heightClass+" flex justify-center"}><div style={{height:"100%",aspectRatio:"4/5"}}><Specimen {...template} ink={template.palettes[paletteIndex]?.id}/></div></div>
}