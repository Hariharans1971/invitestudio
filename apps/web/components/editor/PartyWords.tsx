"use client";
import {useState} from "react";
import {birthdays} from "@/lib/wording";
import type {InvitationContent as Card} from "@/lib/api";
const choices:Record<string,string[]>={
  birthday:["Join us for cake and games","Keep it a surprise","Dinner and dancing","Parents are welcome to stay","Drop-off party - collect at the end","No gifts, please"],
  wedding:["Join us as we say yes","Dinner and dancing to follow","Celebrate our wedding with us"],
  engagement:["We’re getting married","Join us for our engagement","A little party for a big yes"],
  housewarming:["Come see our new home","Our door is open","Join us for lunch at our new place"]
};
export function PartyWords({content,update}:{content:Card;update:(p:Partial<Card>)=>void}){
  const [age,change]=useState("");
  const [offer,ask]=useState("");
  if(!content.languages.includes("en"))return null;
  const birthday=content.category==="birthday";
  const first=content.familyLines[0];
  const options=choices[content.category]??["You’re invited","Join us for a celebration","We hope you can make it"];
  const theme=birthdays[content.appearance.templateId];
  function apply(en:string){
    update({familyLines:[{en,ta:first?.ta??""},...content.familyLines.slice(1)]});
    ask("");
  }
  function choose(en:string){
    if(first?.en.trim()&&first.en!==en)ask(en);else apply(en)
  }
  return <div className="party-words">
    <strong>{birthday?"Birthday wording":"Message ideas"}</strong>
    <p>Choose a short line below the headline</p>
    {birthday&&<div className="party-age">
      <label>Age <input type="text" inputMode="numeric" placeholder="Optional" maxLength={3} value={age} onChange={e=>change(e.target.value.replace(/\D/g,""))}/></label>
      <button type="button" disabled={!Number(age)} onClick={()=>choose("Turning "+Number(age)+" - come celebrate")}>Use age</button>
    </div>}
    <div className="party-choices">{[...new Set(theme?[theme[2],...options]:options)].map(s=><button type="button" key={s} aria-pressed={first?.en===s} onClick={()=>choose(s)}>{s}</button>)}</div>
    {offer&&<div role="status"><p>Replace your message with “{offer}”?</p>
      <button type="button" onClick={()=>apply(offer)}>Replace message</button> <button type="button" onClick={()=>ask("")}>Keep mine</button></div>}
  </div>
}