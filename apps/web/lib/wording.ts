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
export function eventLabel(label:string,headline:string,category:string){
  const kind=category.replaceAll("-"," ");
  const event=label?.trim()||kind;
  const words=(s:string)=>" "+s.normalize("NFKC").toLowerCase().replace(/[\s\p{P}]+/gu," ").trim()+" ";
  if(same(event,headline)||(same(event,kind)&&words(headline).includes(words(kind))))return "";
  return event;
}
export function autoTitle(names:Card["names"]){
  const title=names.en?.trim()||names.ta?.trim()||"";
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
export const tamilOccasions:Record<string,string>={wedding:"திருமணம்",engagement:"நிச்சயதார்த்தம்",birthday:"பிறந்தநாள்",housewarming:"புதுமனை புகுவிழா",anniversary:"திருமண நாள்","baby-shower":"வளைகாப்பு",reception:"வரவேற்பு","naming-ceremony":"பெயர் சூட்டு விழா",festival:"திருவிழா",graduation:"பட்டமளிப்பு விழா"};
export function shareText(c:Card,language:"en"|"ta"="en"){
  const tamil=c.languages.length===1?c.languages[0]==="ta":language==="ta";
  if(tamil){
    const read=(s?:Card["names"])=>s?.ta?.trim()||s?.en?.trim()||"";
    const kind=tamilOccasions;
    const intro=distinct([kind[c.category]||"அழைப்பிதழ்",read(c.names)||c.title,...c.familyLines.map(read)]).join("\n");
    return [intro,...c.ceremonies.map(e=>{
      const venue=c.venues.find(v=>v.id===e.venueId);
      const day=e.date?new Date(e.date+"T12:00:00").toLocaleDateString("ta-IN",{day:"numeric",month:"short",year:"numeric"}):"";
      const when=[day,e.startTime,e.endTime].filter(Boolean).join(" - ")+(e.endsNextDay?" (மறுநாள்)":"");
      return distinct([read(e.name),when,read(venue?.name),venue?.address||"",venue?.mapLink||""]).join("\n")
    })].filter(Boolean).join("\n\n");
  }
  const heading=c.names.en||c.names.ta||c.title||"";
  const header=distinct([heading,...c.familyLines.map(l=>l.en||l.ta||"")]);
  const events=c.ceremonies.map(e=>{
    const v=c.venues.find(v=>v.id===e.venueId);
    const date=e.date?new Date(e.date+"T12:00:00"):null;
    const day=date&&Number.isFinite(+date)?date.toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"}):"";
    const event=eventLabel(e.name.en||e.name.ta,heading,c.category);
    const label=same(event,c.category.replaceAll("-"," "))&&c.ceremonies.length===1?"":event;
    const time=[e.startTime,e.endTime].filter(Boolean).join(" - ")+(e.endsNextDay?" (next day)":"");
    const when=distinct([header.some(t=>same(t,label))?"":label,day,time]).join(" - ");
    const where=distinct([v?.name.en||v?.name.ta||"",v?.address||""]).join(", ");
    return [when,where,v?.mapLink?.trim()].filter(Boolean).join("\n");
  });
  const occasion=eventLabel("",heading,c.category);
  const intro=occasion&&!header.some(t=>same(t,occasion))&&c.ceremonies.length<=1&&(!c.ceremonies[0]?.name.en||same(c.ceremonies[0].name.en,occasion))?occasion.replace(/^./,s=>s.toUpperCase())+" invitation":"";
  return [distinct([intro,...header]).join("\n"),...events].filter(Boolean).join("\n\n");
}