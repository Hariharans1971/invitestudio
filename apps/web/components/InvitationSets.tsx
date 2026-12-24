"use client";
import {useState,useEffect} from "react";
import {ArrowRight} from "lucide-react";
import {useRouter} from "next/navigation";
import {inTamil,readHeading} from "@/lib/heading";
import {plans,buildSet} from "@/lib/sets";
import {writeTransfer} from "@/lib/transfer";
import {colors} from "@/lib/press";
import {PressCanvas} from "./card/PressCanvas";
import "./sets.css";

export function InvitationSets(){
  const [ready,setReady]=useState(false);
  useEffect(()=>{
    const heading=readHeading();
    if(inTamil(heading))tamil(heading);else english(heading);
    setReady(true);
  },[]);
  const router=useRouter();
  const [index,choose]=useState(0);
  const [skip,setSkip]=useState<string[]>([]);
  const [date,setDate]=useState("");
  const [en,english]=useState("");
  const [ta,tamil]=useState("");
  const [error,warn]=useState("");
  const [front,bring]=useState(0);
  const plan=plans[index]!;
  const card=buildSet(plan,date,{en,ta},skip);
  const events=card.ceremonies;
  const language=ta.trim()&&!en.trim()?"ta":"en";
  const title=card.names[language]||plan.example;
  return <section id="sets" className="set-section">
    <div className="inv-fit set-layout">
      <div className="set-desk">
        <div className="set-stack">
          {events.map((event,i)=>{
            const offset=(events.length+i-front)%events.length;
            const side=offset===0?"center":offset===1?"right":offset===2?"left":"back";
            const day=event.date?new Date(event.date+"T12:00").toLocaleDateString(language+"-IN",{day:"numeric",month:"short",year:"numeric"}):"";
            return <button key={plan.template+event.name.en} className={"set-"+side} aria-pressed={i===front} aria-label={"Preview "+event.name.en} onClick={()=>bring(i===front?(i+1)%events.length:i)}>
              <PressCanvas small id={plan.template} ink={colors(plan.template,"default")} lines={[event.name[language]!,title,"",[day,event.startTime].filter(Boolean).join(" · "),""]}/>
            </button>
          })}
        </div>
        <div className="set-pages">{events.map((event,i)=><button key={event.name.en} onClick={()=>bring(i)} aria-pressed={front===i}>{event.name[language]}</button>)}</div>
      </div>
      <form onSubmit={e=>{
        e.preventDefault();
        try{
          const id=crypto.randomUUID();
          writeTransfer("set-"+id,{content:card,created:Date.now()});
          router.push("/studio?template="+plan.template+"&set="+id);
        }catch{warn("Allow tab storage to continue with this set.")}
      }}>
        <h2>One design.<br/><em>Every ceremony.</em></h2>
        <p>Pick the moments you want to include. We’ll make a matching card for each, with suggested times you can edit.</p>
        <fieldset disabled={!ready} className="set-fields">
          <label>Celebration<select value={index} onChange={e=>{choose(+e.target.value);setSkip([]);bring(0)}}>{plans.map((p,i)=><option key={p.label} value={i}>{p.label}</option>)}</select></label>
          <label>First day<input type="date" max="9998-12-31" value={date} onChange={e=>setDate(e.target.value)}/></label>
          <label>Headline in English<input placeholder={plan.example} value={en} maxLength={70} onChange={e=>english(e.target.value)}/></label>
          <label>தமிழில் தலைப்பு<input lang="ta" placeholder="உங்கள் பெயர்கள்" value={ta} maxLength={70} onChange={e=>tamil(e.target.value)}/></label>
        </fieldset>
        <div className="set-include">{plan.events.map(([name,local,day,time])=>{
          const include=!skip.includes(name);
          return <label key={name}><input type="checkbox" disabled={!ready||include&&events.length===1} checked={include} onChange={()=>{bring(0);setSkip(include?[...skip,name]:skip.filter(m=>m!==name))}}/>{language==="ta"?local:name}<span>Day {day+1} · {time}</span></label>
        })}</div>
        <button disabled={!ready} className="inv-primary">Customise {events.length} {events.length===1?"card":"cards"} <ArrowRight size={17}/></button>
        {error&&<p role="alert">{error}</p>}
      </form>
    </div>
  </section>
}
