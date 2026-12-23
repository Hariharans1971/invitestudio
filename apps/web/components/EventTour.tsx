"use client";
import Link from "next/link";
import {useState,useEffect} from "react";
import {TripPlan} from "./TripPlan";
import {Plan} from "./host/Plan";
import {sample,sampleCounts} from "./host/event-data";
import {Specimen} from "./PressLibrary";
export function EventTour(){
  const [ready,setReady]=useState(false);
  useEffect(()=>setReady(true),[]);
  const [view,set]=useState("Family reply");
  const [dinner,change]=useState(2);
  const [party,adjust]=useState(4);
  const data={...sampleCounts,perCeremony:{"0":dinner+30,"1":party+35}};
  return <section className="suite-tour"><div><h2>One invitation for the whole family</h2>
    <p>Try a dinner and dance party with four guests. Change who’s attending and see the host’s meal count update.</p>
    <div className="suite-buttons">{["Family reply","Host totals","Guest schedule"].map(x=><button disabled={!ready} key={x} aria-pressed={view===x} onClick={()=>set(x)}>{x}</button>)}</div>
    <Link href="/workspace-demo">Open the sample dashboard →</Link>
    </div>
    <div className="suite-demo">
      <div hidden={view!=="Family reply"}><div className="suite-reply"><Specimen id="birthday-05" category="birthday"/>
        <div><b>Sample RSVP - family of four</b>
        {[dinner,party].map((value,i)=><label key={i}>{i?"Dance party":"Dinner"} - {value} of 4
          <input disabled={!ready} type="range" min="0" max="4" value={value} onChange={e=>(i?adjust:change)(Number(e.target.value))}/></label>)}
        <button className="ed-btn" onClick={()=>set("Host totals")}>See updated totals →</button>
        <p>Includes 30 dinner and 35 party guests from other replies</p></div></div></div>
      <div hidden={view!=="Host totals"}><Plan data={data} id="tour" demo/></div>
      <div hidden={view!=="Guest schedule"}><TripPlan scope="sample" content={sample().content!} lang="en"/></div>
    </div>
  </section>
}