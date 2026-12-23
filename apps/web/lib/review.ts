import type {InvitationContent} from "./api";
export type Check={panel:"Wording"|"Schedule"|"Venue";message:string;index:number};
export function review(c:InvitationContent,today:string){
  const issues:Check[]=[];
  if(!c.names.en?.trim()&&!c.names.ta?.trim())issues.push({panel:"Wording",message:"Add a headline",index:0});
  const bilingual=c.languages.length===2;
  const missing=(s?:InvitationContent["names"])=>!!s?.en?.trim()!==!!s?.ta?.trim();
  if(bilingual&&(missing(c.names)||c.familyLines.some(missing)))issues.push({panel:"Wording",message:"Check missing English or Tamil wording. Untranslated lines use the other language.",index:0});
  const spans:{start:number;end:number;index:number}[]=[];
  if(!c.ceremonies.length)issues.push({panel:"Schedule",message:"Add an event",index:0});
  c.ceremonies.forEach((e,index)=>{
    const add=(panel:Check["panel"],message:string)=>issues.push({panel,message:(c.ceremonies.length>1?"Event "+(index+1)+" - ":"")+message,index});
    if(!e.date)add("Schedule","Choose a date");
    else if(e.date<today)add("Schedule","Check the date in the past");
    if(!e.startTime)add("Schedule","Add a start time");
    else if(e.endTime&&!e.endsNextDay&&e.endTime<=e.startTime)add("Schedule","Check end time or choose next day");
    if(e.date&&e.startTime){
      const start=Date.parse(e.date+"T"+e.startTime+"Z");
      const end=e.endTime?Date.parse(e.date+"T"+e.endTime+"Z")+(e.endsNextDay?86400000:0):start+60000;
      for(const span of spans){
        if(start<span.end&&end>span.start)add("Schedule","Overlaps event "+(span.index+1)+". Check the times.");
      }
      spans.push({start,end,index});
    }
    if(bilingual&&missing(e.name))add("Schedule","Check the event name in both languages");
    const venue=c.venues.find(v=>v.id===e.venueId);
    if(!venue&&c.venues.length)add("Schedule","Choose a venue for this event");
    else if(!venue||!(venue.name.en?.trim()||venue.name.ta?.trim()||venue.address.trim()))add("Venue","Add a venue name or address");
    if(bilingual&&missing(venue?.name))add("Venue","Check the venue name in both languages");
    if(venue?.mapLink.trim()&&!/^https?:\/\/[^\s/]+/i.test(venue.mapLink.trim()))add("Venue","Check the map link");
  });
  return issues;
}