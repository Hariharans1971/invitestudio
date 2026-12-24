"use client";
import {useEffect,useRef,useState} from "react";
import {ArrowRight,X,ArrowLeftRight} from "lucide-react";
import {useRouter} from "next/navigation";
import Link from "next/link";
import {motion,useReducedMotion} from "motion/react";
import {PressCanvas} from "./card/PressCanvas";
import {editionIds,occasion} from "@/lib/heritage";
import {emptyContent} from "./editor/types";
import {colors,design,styles,linesOf} from "@/lib/press";
import {inTamil} from "@/lib/heading";
import {autoTitle} from "@/lib/wording";
import {writeTransfer} from "@/lib/transfer";

export function ProofTable({cards,initial,close}:{cards:string[];initial:string;close:()=>void}){
 const router=useRouter();
 const box=useRef<HTMLDialogElement>(null);
 const reduced=useReducedMotion();
 const [en,change]=useState(inTamil(initial)?"":initial),[ta,tamil]=useState(inTamil(initial)?initial:""),[date,choose]=useState(""),[where,setPlace]=useState("");
 const [script,switchLang]=useState<"en"|"ta">(inTamil(initial)?"ta":"en");
 const [error,say]=useState("");
 useEffect(()=>{
   const el=box.current!;el.showModal();
   return ()=>el.close();
 },[]);
 function make(id:string){
   const doc=emptyContent(occasion(id),id);
   doc.names={en,ta};doc.title=autoTitle(doc.names);
   doc.languages=ta.trim()?(en.trim()?["en","ta"]:["ta"]):["en"];
   doc.venues=[{id:"v1",name:{en:where,ta:""},address:"",mapLink:""}];
   doc.ceremonies=[{id:"c1",name:{en:"",ta:""},date,startTime:"",endTime:"",endsNextDay:false,venueId:"v1"}];
   return doc;
 }
 function useDesign(id:string){
   try{
     const key=crypto.randomUUID();
     writeTransfer("set-"+key,{content:make(id),created:Date.now()});
     router.push("/studio?template="+id+"&set="+key+"&proof=1");
   }catch{say("Allow storage in this tab to keep your design.")}
 }
 const value=script==="ta"?ta:en;
 const parts=value.split(/\s+(?:&|and|மற்றும்)\s+/);
 return <dialog ref={box} className="proof-table" onCancel={e=>{e.preventDefault();close()}} aria-label="Design comparison">
  <header><h2>{cards.length===1?"Preview design":"Compare designs"}</h2><button aria-label="Close preview" className="round-tool" onClick={close}><X size={20}/></button></header>
  <div className="proof-fields">
    <label>English headline<input value={en} onFocus={()=>switchLang("en")} onChange={e=>change(e.target.value)} maxLength={70} placeholder="Meera & Aarav"/></label>
    <label>தமிழில் தலைப்பு<input value={ta} lang="ta" onFocus={()=>switchLang("ta")} onChange={e=>tamil(e.target.value)} maxLength={70} placeholder="மீரா & ஆரவ்"/></label>
    <label>Event date<input type="date" value={date} onChange={e=>choose(e.target.value)}/></label>
    <label>Venue<input value={where} maxLength={100} placeholder="Chennai" onChange={e=>setPlace(e.target.value)}/></label>
  </div>
  <div className="proof-options"><button aria-pressed={script==="en"} onClick={()=>switchLang("en")}>English</button><button aria-pressed={script==="ta"} onClick={()=>switchLang("ta")}>தமிழ்</button>
   {parts.length===2&&<button onClick={()=>{const next=parts.reverse().join(script==="ta"?" மற்றும் ":" & ");if(script==="ta")tamil(next);else change(next)}}><ArrowLeftRight size={15}/>Swap names</button>}
  </div>
  <p role="status">{error||(!value.trim()?"Sample names show until you enter your own. Only your entries carry into the editor.":"Your entries stay in this tab until you choose to save to your account.")}</p>
  <div className="proof-cards">{cards.map((id,i)=>{
    const doc=make(id);
    const lines=linesOf(doc,script);
    if(!value.trim())lines[1]=script==="ta"?"உங்கள் விழா":"Your celebration";
    return <motion.article key={id} initial={false} animate={reduced?{}:{y:[25,0],opacity:[.4,1],rotateY:[-18,0]}} transition={{duration:.65,delay:.1*i}}>
      <PressCanvas id={id} ink={colors(id,"default")} lines={lines} small/>
      <h3>{styles[design(id)]}</h3>
      <button className="inv-primary" onClick={()=>useDesign(id)}>Use design <ArrowRight size={16}/></button>
      {editionIds.includes(id)&&<Link href={"/unbox?template="+id} target="_blank">Open 3D sample ↗</Link>}
    </motion.article>
  })}</div>
 </dialog>
}
