import {folios,captions,phrases} from "./folio";
import type {InvitationContent as Card, TemplateSummary} from "./api";
export const birthdays:Record<string,[string,string,string]>={
  "birthday-01":["Candles and cake","Make a wish","Join us for cake and games"],
  "birthday-02":["Vinyl club","Birthday mixtape","Bring a song for the playlist"],
  "birthday-03":["Cherry satin","Make a wish","Stay for a slice of cake"],
  "birthday-04":["Cherry on top","One sweet year","Celebrate a first birthday with us"],
  "birthday-05":["Mirrorball","After hours","Dinner first, dancing next"],
  "birthday-06":["Balloon parade","Up, up and away","Come play and stay for cake"],
  "birthday-07":["Cinema ticket","Movie night","Pick a seat and grab some popcorn"]
};
export function labelTemplate(t:TemplateSummary){
  const tile=folios.indexOf(t.id);if(tile>=0)return {...t,name:captions[tile]!,description:phrases[tile]!};
  const theme=birthdays[t.id];
  return theme?{...t,name:theme[0],description:theme[2]}:t;
}
export const same=(a:string,b:string)=>{
  const key=(s:string)=>s.normalize("NFKC").toLowerCase().replace(/[\s\p{P}]+/gu,"");
  return !!key(a)&&key(a)===key(b);
};
export function autoTitle(names:Card["names"]){
  const title=names.en.trim()||names.ta.trim();
  return title&&title.length<3?title+" - Invitation":title.slice(0,100);
}
export function editCard(prev:Card,patch:Partial<Card>):Card{
  const next={...prev,...patch};
  if(patch.names&&patch.title===undefined&&(!prev.title.trim()||prev.title===autoTitle(prev.names))){
    next.title=autoTitle(patch.names);
  }
  return next;
}
export function distinct(parts:string[]){
  return parts.filter((s,i)=>s.trim()&&!parts.slice(0,i).some(t=>same(t,s)));
}
export function shareText(c:Card){
  const heading=c.names.en||c.names.ta||c.title;
  const header=distinct([heading,...c.familyLines.map(l=>l.en||l.ta)]);
  const events=c.ceremonies.map(e=>{
    const v=c.venues.find(v=>v.id===e.venueId);
    const date=e.date?new Date(e.date+"T12:00:00"):null;
    const day=date&&Number.isFinite(+date)?date.toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"}):"";
    const event=e.name.en.trim()||e.name.ta.trim()||c.category.replaceAll("-"," ");
    const time=[e.startTime,e.endTime].filter(Boolean).join(" - ")+(e.endsNextDay?" (next day)":"");
    return distinct([header.some(t=>same(t,event))?"":event,day,time,v?.name.en||v?.name.ta||"",v?.address||"",v?.mapLink||""]).join(" - ");
  });
  return [...header,...events].filter(Boolean).join("\n");
}