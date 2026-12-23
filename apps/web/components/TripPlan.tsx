"use client";
import {useState} from "react";
import {agenda,calendar} from "@/lib/itinerary";
import type {InvitationContent} from "@/lib/api";
export function TripPlan({content,lang,scope}:{content:InvitationContent;lang:"en"|"ta";scope:string}){
  const rows=agenda(content,lang);
  const [skip,set]=useState<string[]>([]);
  const [note,say]=useState("");
  const [alarm,change]=useState(0);
  const [busy,pending]=useState(false);
  const ta=lang==="ta";
  const selected=rows.filter(r=>!skip.includes(r.id));
  if(!rows.length)return null;
  const text=[rows[0]!.title,...selected.map(r=>[r.name,r.label,r.place,r.map].filter(Boolean).join("\n"))].join("\n\n");
  function save(blob:Blob,name:string){
    const url=URL.createObjectURL(blob);
    const a=document.createElement("a");a.href=url;a.download=name;a.click();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  function download(ics:boolean){
    save(new Blob([ics?calendar(selected,scope,alarm):text],{type:ics?"text/calendar;charset=utf-8":"text/plain;charset=utf-8"}),ics?"schedule.ics":"directions.txt");
    say(ics?(ta?"காலண்டரில் கோப்பைத் திறக்கவும்":"Open the file in your calendar. Alerts depend on your calendar settings."):(ta?"இணையம் இல்லாமலும் பார்க்கலாம்":"Keep this copy for offline use"));
  }
  async function pass(){
    pending(true);say("");
    try{
      const {phonePass}=await import("@/lib/phone-pass");
      save(await phonePass(selected,ta),"my-day.png");
      say(ta?"நிகழ்ச்சி நிரலைச் சேமிக்கவும்":"Keep the image on your phone. Map links need internet access.");
    }catch{say(ta?"படத்தை உருவாக்க முடியவில்லை. முகவரிகளைப் பதிவிறக்கவும்.":"Couldn’t save the image. Download offline directions instead.")}
    finally{pending(false)}
  }
  return <section className="suite-trip"><h2>{ta?"என் நிகழ்ச்சிகள்":"My day"}</h2>
    <p>{ta?"சேமிக்க வேண்டிய நிகழ்ச்சிகளைத் தேர்வு செய்யவும். இது உங்கள் வருகைப் பதிவை மாற்றாது.":"Choose events to save on this device. Your RSVP stays separate."}</p>
    {rows.map(r=><label key={r.id}><input type="checkbox" checked={!skip.includes(r.id)} onChange={()=>{say("");set(skip.includes(r.id)?skip.filter(i=>i!==r.id):[...skip,r.id])}}/>
      <span><b>{r.name}</b><br/>{r.label}<br/>{r.place}</span></label>)}
    {selected.map((row,i)=>{
      const previous=selected[i-1];
      if(!previous||!(previous.end>previous.start))return null;
      const gap=(row.start-previous.end)/60000;
      if(gap>=30||gap>=0&&(!row.place||!previous.place||row.place===previous.place))return null;
      return <p key={row.id}>{row.name} · {gap<0?(ta?"நேரம் ஒன்றுடன் ஒன்று மோதுகிறது":"Overlaps the previous event"):(ta?"இடம் மாற "+gap+" நிமிடங்கள்":gap+" minutes to change venues")}</p>
    })}
    <label>{ta?"காலண்டர் நினைவூட்டல்":"Calendar alert"}
      <select value={alarm} onChange={e=>{change(+e.target.value);say("")}}>
        <option value={0}>{ta?"இல்லை":"None"}</option>
        {[15,30,60,120].map(n=><option key={n} value={n}>{n} {ta?"நிமிடங்களுக்கு முன்":"min before"}</option>)}
      </select>
    </label>
    <div className="suite-buttons"><button disabled={!selected.length} onClick={()=>download(true)}>{ta?"காலண்டர்":"Calendar"} ({selected.length})</button>
      <button disabled={busy||!selected.length} onClick={pass}>{busy?"…":ta?"படமாகச் சேமி":"Save phone pass"}</button>
      <button disabled={!selected.length} onClick={()=>download(false)}>{ta?"முகவரிகளைச் சேமி":"Offline directions"}</button></div>
    {note&&<p role="status">{note}</p>}
  </section>
}
