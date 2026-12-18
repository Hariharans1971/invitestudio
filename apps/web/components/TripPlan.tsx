"use client";
import {useState} from "react";
import {agenda,calendar} from "@/lib/itinerary";
import type {InvitationContent} from "@/lib/api";
export function TripPlan({content,lang,scope}:{content:InvitationContent;lang:"en"|"ta";scope:string}){
  const rows=agenda(content,lang);
  const [skip,set]=useState<string[]>([]);
  const [note,say]=useState("");
  const selected=rows.filter(r=>!skip.includes(r.id));
  if(!rows.length)return null;
  const text=[rows[0]!.title,...selected.map(r=>[r.name,r.label,r.place,r.map].filter(Boolean).join("\n"))].join("\n\n");
  function download(ics:boolean){
    const blob=new Blob([ics?calendar(selected,scope):text],{type:ics?"text/calendar;charset=utf-8":"text/plain;charset=utf-8"});
    const url=URL.createObjectURL(blob);
    const a=document.createElement("a");a.href=url;a.download=ics?"schedule.ics":"directions.txt";a.click();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
    say(ics?"Open the calendar file to import your events":"Keep this copy for offline use");
  }
  return <section className="suite-trip"><h2>My day</h2>
    <p>Choose events to save on this device. Your RSVP stays separate.</p>
    {rows.map(r=><label key={r.id}><input type="checkbox" checked={!skip.includes(r.id)} onChange={()=>{say("");set(skip.includes(r.id)?skip.filter(i=>i!==r.id):[...skip,r.id])}}/>
      <span><b>{r.name}</b><br/>{r.label}<br/>{r.place}</span></label>)}
    <div className="suite-buttons"><button disabled={!selected.length} onClick={()=>download(true)}>Calendar ({selected.length})</button>
    <button disabled={!selected.length} onClick={()=>download(false)}>Offline directions</button></div>
    {note&&<p role="status">{note}</p>}
  </section>
}