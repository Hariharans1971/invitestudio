"use client";
import {useState,useRef} from "react";
import Link from "next/link";
import {ArrowRight,Play,Check,ChevronLeft,ChevronRight} from "lucide-react";
import {Specimen} from "../PressLibrary";
import {editions,occasion} from "@/lib/heritage";
const order=[0,2,8,4,9,3,10,7,5,11,6,1];
export function InvitationHero(){
  const [at,select]=useState(0);
  const start=useRef<number|null>(null);
  function turn(n:number){select(i=>(i+n+order.length)%order.length)}
  return <section className="inv-hero">
    <div className="inv-fit">
      <div className="inv-copy">
        <h1>Invitations that<br/><em>feel like you.</em>
          <svg aria-hidden="true" width="90" height="66" viewBox="0 0 100 66" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M3 57C22 46 84 34 81 12 79 -1 59 12 52 26 51 11 35 7 34 23 32 48 72 63 95 40"/></svg>
        </h1>
        <p>Personalise a card or 3D video, share on WhatsApp, and collect family RSVPs in English or Tamil.</p>
        <div className="inv-links">
          <a className="inv-primary" href="#templates">Explore templates <ArrowRight size={19}/></a>
          <Link className="inv-secondary" href="/story"><Play size={16} fill="currentColor"/> Watch 3D stories</Link>
        </div>
        <div className="inv-perks">{["Free downloads","No watermark","No signup to design"].map(t=><span key={t}><Check size={15} strokeWidth={2.5}/>{t}</span>)}</div>
      </div>
      <div className="inv-carousel" role="region" aria-label="Featured invitations" aria-roledescription="carousel">
        <div className="inv-fan" onPointerMove={e=>{
          if(e.pointerType!=="mouse"||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
          const box=e.currentTarget.getBoundingClientRect();
          e.currentTarget.style.setProperty("--tilt",((e.clientX-box.left)/box.width-.5)*15+"deg");
        }} onPointerLeave={e=>e.currentTarget.style.removeProperty("--tilt")} onTouchStart={e=>{start.current=e.touches[0]?.clientX??null}} onTouchEnd={e=>{
          const dx=(e.changedTouches[0]?.clientX??0)-(start.current??0);
          if(start.current!==null&&Math.abs(dx)>42)turn(dx<0?1:-1);start.current=null;
        }}>
          {order.map((edition,i)=>{
            const [id,name]=editions[edition]!;
            const position=(i-at+order.length)%order.length;
            const offset=position===order.length-1?-1:position;
            const away=offset>1;
            return <Link key={id} href={"/studio?template="+id}
              className={"inv-print "+(away?"away":offset===0?"front":offset<0?"left":"right")}
              tabIndex={away?-1:0} aria-hidden={away} aria-label={(offset===0?"Personalise ":"Preview ")+name}
              onClick={e=>{if(offset){e.preventDefault();turn(offset)}}}>
              <Specimen id={id} category={occasion(id)}/>
            </Link>
          })}
        </div>
        <div className="inv-controls">
          <button aria-label="Previous invitation" onClick={()=>turn(-1)}><ChevronLeft size={17}/></button>
          <span aria-live="polite">{editions[order[at]!]![1]}</span>
          <button aria-label="Next invitation" onClick={()=>turn(1)}><ChevronRight size={17}/></button>
        </div>
      </div>
    </div>
  </section>
}
