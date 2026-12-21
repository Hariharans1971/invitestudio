"use client";
import {folios,folioRows} from "@/lib/folio";
import {photos,type Crop} from "@/lib/photography";
import {useState} from "react";
import Link from "next/link";
import {contrastRatio} from "@/lib/contrast";
import {linesOf,colors} from "@/lib/press";
import {PressCanvas} from "./PressCanvas";
import type {InvitationContent,TemplateSummary} from "@/lib/api";
export function bestContrastOn(surface: string, candidateA: string, candidateB: string): string {
  return contrastRatio(surface, candidateA) >= contrastRatio(surface, candidateB)
    ? candidateA
    : candidateB;
}


export function GreetingCard({
  content,
  template, page, onPage, localPhoto, crop,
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
  localPhoto?:string; crop?:Crop;
  page?:number; onPage?:(page:number)=>void;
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

  const [active,setActive]=useState(-1);
  const [selected,setSelected]=useState(0);
  const index=page??(content.ceremonies[selected]?selected:0);
  const lang=content.languages.length===1?content.languages[0]!:language;
  const lines=linesOf(content,lang,index);
  const e=content.ceremonies[index];
  const venue=content.venues.find(v=>v.id===e?.venueId);
  const {templateId,paletteId}=content.appearance;
  const hero=content.photos.find(p=>p.role==="hero")??content.photos[0];
  const Heading=headingTag;
  const fields=["Event","Headline","Message","Date and time","Venue"];
  const raw=[e?.name[lang],content.names[lang],content.familyLines[0]?.[lang],"",venue?.name[lang]];
  const patch=(i:number,value:string)=>{
    if(!onEditContent)return;
    const field=(s={en:"",ta:""})=>({...s,[lang]:value});
    if(i===1)onEditContent({names:field(content.names)});
    if(i===2)onEditContent({familyLines:value||content.familyLines.length?[field(content.familyLines[0]),...content.familyLines.slice(1)]:[]});
    if(i===0&&e)onEditContent({ceremonies:content.ceremonies.map(x=>x===e?{...x,name:field(x.name)}:x)});
    if(i===4&&venue)onEditContent({venues:content.venues.map(x=>x===venue?{...x,name:field(x.name)}:x)});
  };
  return <article className={"press-sheet "+className} data-testid="greeting-card">
    <Heading className={textFirst?"text-3xl font-bold":"sr-only"} style={textFirst?undefined:{position:"absolute",width:1,height:1,overflow:"hidden",clipPath:"inset(50%)"}}>{lines[1]||"Invitation"}</Heading>
    {content.ceremonies.length>1&&<select aria-label="Select ceremony" className="press-select" value={index} onChange={ev=>(onPage??setSelected)(Number(ev.target.value))}>
      {content.ceremonies.map((x,i)=><option key={x.id} value={i}>{x.name[lang]||x.date||"Event "+(i+1)}</option>)}
    </select>}
    {textFirst?<div className="space-y-3 text-xl">{lines.map((v,i)=>i!==1&&v?<p key={i}>{v}</p>:null)}</div>:
      <div className={animateReveal?"press-frame press-enter":"press-frame"}>
        <PressCanvas typography={content.appearance.typographyId} id={templateId} ink={colors(templateId,paletteId)}
          lines={editable?lines.map((v,i)=>active===i?"":(v||raw[i]?.trim()||(i===0&&lines[1])||((i===0||i===3)&&!e)||(i===4&&!venue))?v:["Event",content.category==="birthday"?"Name or headline":"Your headline","Add a message","Choose date","Add venue"][i]!):lines}
          crop={crop} src={localPhoto||(hero?.storageKey?"/api/media/"+hero.storageKey:undefined)}/>
        {editable&&fields.map((field,i)=>{
          if((i===0&&!e)||(i===4&&!venue)||(i===3&&!e))return null;
          const picture=photos.includes(templateId)||localPhoto||hero?.storageKey;
          const row=folioRows(folios.indexOf(templateId))[i]!;
          const style=folios.includes(templateId)?{top:(row[0]!-(i===1?34:14))/5+"%",height:i===1?"13.6%":"5.6%"}:picture?{top:[45,53,69.5,77.5,85.5][i]+"%",height:i===1?"16.5%":"8%"}:{top:[28,36,57,66,75][i]+"%",height:i===1?"21%":"9%"};
          return active===i?<div key={i} className="press-field" style={style}
            onBlur={ev=>{if(!ev.currentTarget.contains(ev.relatedTarget))setActive(-1)}}
            onKeyDown={ev=>{if(ev.key==="Enter"||ev.key==="Escape")setActive(-1)}}>
            {i===3&&e? (["date","startTime"] as const).map(k=><input key={k} autoFocus={k==="date"} type={k==="date"?"date":"time"} aria-label={k} value={e[k]} onChange={ev=>onEditContent?.({ceremonies:content.ceremonies.map(c=>c===e?{...c,[k]:ev.target.value}:c)})}/>):
            <input aria-label={field} autoFocus placeholder={field} value={raw[i]??""} onChange={ev=>patch(i,ev.target.value)}/>}
          </div>:<button key={i} type="button" className="press-hit" aria-label={"Edit "+field} style={style} onClick={()=>setActive(i)}/>;
        })}
      </div>}
    {rsvpHref&&<Link className="press-cta" href={rsvpHref}>RSVP</Link>}
    {countdownNode}
    {rsvpHref&&content.familyLines.slice(1).map((s,i)=><p key={i}>{s[lang]||s.en||s.ta}</p>)}
  </article>;
}
