"use client";
import Link from "next/link";
import {useEffect,useRef,useState} from "react";
import {motion,useScroll,useTransform,useReducedMotion} from "motion/react";
import {ArrowUpRight,Pause,Play,Heart} from "lucide-react";
import {editions,occasion} from "@/lib/heritage";
import {useHeading} from "@/lib/heading";
import {ProofTable} from "../ProofTable";
import {Specimen} from "../PressLibrary";
import {ScrollEntranceDoors} from "./ScrollEntranceDoors";
import {InvitationHero} from "./InvitationHero";

export function PalaceTour(){
 const heading=useHeading();
 const [at,select]=useState("wedding-08");
 const [proof,open]=useState("");
 const [current,render]=useState("");
 useEffect(()=>{
   const timer=setTimeout(()=>render(heading.value.trim()),180);
   return ()=>clearTimeout(timer);
 },[heading.value]);
 return <>
   <ScrollEntranceDoors night>
     <InvitationHero heading={heading} current={current} selectDesign={select}/>
   </ScrollEntranceDoors>
   <Ribbon onPick={open} reviewing={!!proof}/>
   {proof&&<ProofTable close={()=>open("")} cards={[proof]} initial={current}/>}
   <LetterScene id={at} current={current}/>
 </>;
}

// Native horizontal scrolling also works for touch, trackpads and keyboard.
// Only the first run is in the accessibility tree. The second run bridges the seam.
function Ribbon({onPick,reviewing}:{onPick:(id:string)=>void;reviewing:boolean}){
 const ref=useRef<HTMLDivElement>(null);
 const reduced=useReducedMotion();
 const [stop,pause]=useState(false);
 const [hover,hold]=useState(false);
 useEffect(()=>{
   const el=ref.current!;
   if(stop||hover||reduced||reviewing)return;
   let last=0,frame=0,position=el.scrollLeft;
   function move(now:number){
     const length=el.scrollWidth/2;
     if(last&&length>0){
       position=(position+Math.min(now-last,64)*.034)%length;
       el.scrollLeft=position;
     }
     last=now;frame=requestAnimationFrame(move);
   }
   const observer=new IntersectionObserver(([entry])=>{
     cancelAnimationFrame(frame);last=0;
     if(entry?.isIntersecting)frame=requestAnimationFrame(move);
   });
   observer.observe(el);
   return ()=>{observer.disconnect();cancelAnimationFrame(frame)};
 },[stop,hover,reduced,reviewing]);
 return <section className="palace-ribbon" aria-label="Invitation gallery">
   <div className="inv-fit ribbon-title">
     <h2>Find your <em>occasion</em></h2>
     <div><Link href="/showcase">All designs <ArrowUpRight size={17}/></Link>
      {!reduced&&<button className="round-tool" onClick={()=>pause(!stop)} aria-label={stop?"Play gallery":"Pause gallery"}>{stop?<Play size={15}/>:<Pause size={15}/>}</button>}</div>
   </div>
   <div className="ribbon-track" ref={ref} onMouseEnter={()=>hold(true)} onMouseLeave={()=>hold(false)}
    onPointerDown={e=>{if(e.pointerType==="touch")pause(true)}} onWheel={e=>{if(e.deltaX)pause(true)}}
    onFocus={e=>{pause(true);if(e.target.matches(":focus-visible"))e.target.scrollIntoView({block:"nearest",inline:"center"})}}>
     {(reduced?[0]:[0,1]).map(run=><div key={run} aria-hidden={run===1} className="ribbon-row">
        {[4,1,3,5,8,6,7,9,10,11,0,2].map(n=>{
          const [id,name]=editions[n]!;
          return <button key={id} tabIndex={run===1?-1:0} onClick={()=>onPick(id)} aria-label={"Preview "+name}>
            <img src={"/samples/"+id+".webp"} width="600" height="750" alt=""/>
            <span>{occasion(id).replaceAll("-"," ")} <ArrowUpRight size={16}/></span>
          </button>
        })}
     </div>)}
   </div>
 </section>
}

function LetterScene({id,current}:{id:string;current:string}){
 const root=useRef<HTMLElement>(null);
 const still=useReducedMotion();
 const {scrollYProgress:p}=useScroll({target:root,offset:["start 95%","center 55%"]});
 const flap=useTransform(p,[.18,.46],[0,177]);
 const seal=useTransform(p,[.05,.21,.76,.99],[1,0,0,1]);
 const rise=useTransform(p,[.36,.85],["15%","-46%"]);
 const tilt=useTransform(p,[.32,.85],[0,-9]);
 const depth=useTransform(p,[.1,.9],[32,0]);
 const turn=useTransform(p,[0,1],[-19,7]);
 const level=useTransform(p,v=>v>.32?0:4);
 const textY=useTransform(p,[0,.8],[60,0]);
 return <section ref={root} className="palace-story">
  <div className="inv-fit">
   <Link href={"/unbox?template="+id} aria-label="Open the wax seal preview" className="letter-space">
    <motion.div className="letter-body" style={still?{}:{rotateX:depth,rotateY:turn}}>
     <motion.div className="letter-lid" style={{rotateX:still?177:flap,zIndex:still?0:level}}><span/></motion.div>
     <motion.div className="letter-insert" style={{y:still?"-46%":rise,rotate:still?-9:tilt}}>
       <Specimen id={id} category={occasion(id)} personal={current}/>
     </motion.div>
     <div className="letter-fold"/><motion.div className="letter-seal" style={{opacity:still?1:seal}}><Heart size={26} fill="currentColor"/></motion.div>
    </motion.div>
   </Link>
   <motion.div className="letter-copy" style={still?{}:{y:textY}}>
     <h2>Sealed with <em>love.</em></h2>
     <p>Let guests break a wax seal, open the palace doors or watch your invitation unfold as a short film.</p>
     <Link href={"/unbox?template="+id}>Try the envelope <ArrowUpRight size={19}/></Link>
     <Link href={"/story?template="+id}>Make a 3D story <ArrowUpRight size={19}/></Link>
   </motion.div>
  </div>
 </section>
}
