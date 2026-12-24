"use client";
import {useEffect,useState} from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {motion,useReducedMotion} from "motion/react";
import {ArrowRight,ChevronLeft,ChevronRight,RotateCcw,RefreshCw} from "lucide-react";
import {Letter} from "./Letter";
import {useHeading,carry} from "@/lib/heading";
import {Specimen} from "../PressLibrary";
import {editions,occasion} from "@/lib/heritage";
import "./showroom.css";

const Model=dynamic(()=>import("./Model").then(m=>m.Model),{ssr:false});
export function Showroom({initial}:{initial:string}){
 const {value}=useHeading();
 const reduced=useReducedMotion();
 const [index,set]=useState(0);
 const selected=editions.find(e=>e[0]===initial)??editions[0];
 // Try other designs for the same occasion first, then the rest of the collection.
 const options=[selected,...editions.filter(e=>e!==selected).sort((a,b)=>
   Number(occasion(b[0])===occasion(selected[0]))-Number(occasion(a[0])===occasion(selected[0])))];
 const [color,tint]=useState("berry");
 const [open,show]=useState(false),[back,flip]=useState(false);
 const [ready,mount]=useState(false);
 const [id,design,names,,place]=options[index]!;
 useEffect(()=>{
   if(!open||reduced)return;
   const timer=setTimeout(()=>mount(true),1950);
   return ()=>clearTimeout(timer);
 },[open,reduced]);
 const src="/samples/"+id+".webp";
 function replay(){flip(false);show(false);mount(false)}
 function change(by:number){replay();set((index+by+editions.length)%editions.length)}
 return <main id="main-content" className="unbox">
   <div className="inv-fit">
    <div className="open-scene">
      <Letter key={id} color={color} open={open} toggle={()=>show(true)} onFlip={()=>flip(!back)}>
       <div className="sample-box">
         <div className="sample-sides" data-back={back}>
          {value?<Specimen id={id} personal={value} category={occasion(id)}/>:<img width={600} height={750} src={src} alt={design+" • "+names}/>}
          <div><strong>Join us</strong><span>14 August 2027</span><span>6 PM · {place}</span>✦</div>
         </div>
         {ready&&!reduced&&!value&&<Model src={src} place={place} back={back}/>}
       </div>
      </Letter>
      <div className="unbox-slider"><button aria-label="Previous design" onClick={()=>change(-1)}><ChevronLeft size={19}/></button><strong aria-live="polite">{design}</strong><button aria-label="Next design" onClick={()=>change(1)}><ChevronRight size={19}/></button></div>
    </div>
    <div className="box-copy">
      <div className="box-switch"><span>Wax seal</span><Link href="/palace">Palace doors</Link><Link href={"/story?template="+id}>Video</Link></div>
      <motion.h1 key={open?1:0} initial={false} animate={reduced?{}:{opacity:[.5,1],y:[12,0]}}>{open?<>An invitation<br/><em>in your hands.</em></>:<>Break the seal.<br/><em>Start the story.</em></>}</motion.h1>
      <p>{open?"Turn the sample over to see the date and venue. Choose this design to make it yours.":"Choose a paper colour for this preview, then tap the gold seal to open your sample invitation."}</p>
      {!open&&<div className="ink-options">
        {["berry","teal","blue"].map((v,i)=><button key={v} aria-label={["Berry paper","Teal paper","Blue paper"][i]} aria-pressed={color===v} onClick={()=>tint(v)} style={{background:["#902144","#08504b","#1f3454"][i]}}/>)}
      </div>}
      <div className="seal-actions">
        {!open?<button className="inv-primary" onClick={()=>show(true)}>Open envelope <ArrowRight size={17}/></button>:<>
          <button className="inv-secondary" onClick={()=>flip(!back)}><RefreshCw size={16}/>{back?"Show card":"Flip card"}</button>
          <button className="round-tool" aria-label="Replay opening" onClick={replay}><RotateCcw size={17}/></button>
        </>}
        <Link href={"/studio?template="+id+carry(value)} className={open?"inv-primary":"use-sample"}>Use design <ArrowRight size={16}/></Link>
      </div>
    </div>
   </div>
 </main>
}
