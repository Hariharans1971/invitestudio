import type {InvitationContent} from "./api";
const escapeText=(s:string)=>s.replace(/\\/g,"\\\\").replace(/\r\n?|\n/g,"\\n").replace(/[,;]/g,"\\$&");
function fold(s:string){
  let out="",bytes=0;
  const encoder=new TextEncoder();
  for(const ch of s){
    const size=encoder.encode(ch).length;
    if(bytes+size>75){out+="\r\n ";bytes=1}
    bytes+=size;out+=ch;
  }
  return out;
}
const utc=(d:number)=>new Date(d).toISOString().replace(/[-:]/g,"").split(".")[0]+"Z";
export function agenda(c:InvitationContent,lang:"en"|"ta"){
  const title=c.names[lang]||c.names.en||c.names.ta||c.title||"Invitation";
  return c.ceremonies.map(e=>{
    const time=(s:string)=>Date.parse(e.date+"T"+s.slice(0,5)+":00+05:30");
    const start=time(e.startTime||"");
    const end=e.endTime?time(e.endTime)+(e.endsNextDay?86400000:0):NaN;
    const v=c.venues.find(v=>v.id===e.venueId);
    const place=[v?.name[lang]||v?.name.en||v?.name.ta,v?.address].filter(Boolean).join(", ");
    const name=e.name[lang]||e.name.en||e.name.ta||"Event";
    return {id:e.id,title,name,start,end,place,label:[e.date,e.startTime?.slice(0,5),"IST"].join(" "),map:/^https?:\/\//i.test(v?.mapLink||"")?v?.mapLink:""};
  }).filter(x=>Number.isFinite(x.start)).sort((a,b)=>a.start-b.start);
}
export function calendar(rows:ReturnType<typeof agenda>,scope:string,alarm=0){
  return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//InviteStudio//Schedule//EN","CALSCALE:GREGORIAN",
    ...rows.flatMap(r=>["BEGIN:VEVENT","UID:"+encodeURIComponent(scope+"-"+r.id)+"@invitestudio","DTSTAMP:"+utc(Date.now()),"DTSTART:"+utc(r.start),
    ...(r.end>r.start?["DTEND:"+utc(r.end)]:[]),"SUMMARY:"+escapeText(r.title+" - "+r.name),"LOCATION:"+escapeText(r.place),
    "DESCRIPTION:"+escapeText(r.map||""),...(Number.isInteger(alarm)&&alarm>0&&alarm<=1440?[
      "BEGIN:VALARM","ACTION:DISPLAY","TRIGGER:-PT"+alarm+"M","DESCRIPTION:"+escapeText(r.name),"END:VALARM"
    ]:[]),"END:VEVENT"]),"END:VCALENDAR",""].map(fold).join("\r\n");
}