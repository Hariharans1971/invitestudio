"use client";
import {useEffect,useState,useRef} from "react";
import Link from "next/link";
import {ArrowRight,Play,Pause,ChevronLeft,ChevronRight} from "lucide-react";
import {motion,useReducedMotion,useMotionValue,useSpring,useScroll,useTransform} from "motion/react";
import {Specimen} from "../PressLibrary";
import {editions,occasion} from "@/lib/heritage";
const order=[0,2,8,4,9,3,10,7,5,11,6,1];
export function InvitationHero(){
  const [at,select]=useState(0);
  const [paused,pause]=useState(false);
  const [hover,setHover]=useState(false);
  const reduced=useReducedMotion();
  const root=useRef<HTMLElement>(null);
  const {scrollYProgress}=useScroll({target:root,offset:["start start","end start"]});
  const parallax=useTransform(scrollYProgress,[0,1],[0,90]);
  const spring={stiffness:95,damping:20};
  const rx=useMotionValue(0),ry=useMotionValue(0);
  const tiltX=useSpring(rx,spring),tiltY=useSpring(ry,spring);
  const start=useRef<number|null>(null);
  useEffect(()=>{
    if(paused||hover||reduced)return;
    const timer=setInterval(()=>{
      const box=root.current?.getBoundingClientRect();
      if(!document.hidden&&box&&box.bottom>box.height*.6&&box.top<innerHeight*.5)
        select(i=>(i+1)%order.length);
    },5600);
    return ()=>clearInterval(timer);
  },[paused,hover,reduced]);
  function turn(n:number){pause(true);select(i=>(i+n+order.length)%order.length)}
  return <section className="inv-hero house-hero" ref={root}>
    <div className="inv-fit">
      <div className="inv-copy">
        <h1>Invitations that<br/><motion.em initial={false} animate={reduced?{}:{opacity:[.3,1],y:[22,0]}} transition={{duration:.85}}>move you.</motion.em>
          <svg aria-hidden="true" width="90" height="66" viewBox="0 0 100 66" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><motion.path initial={{pathLength:1}} animate={reduced?{}:{pathLength:[0,1]}} transition={{duration:1.5,delay:.15}} d="M3 57C22 46 84 34 81 12 79 -1 59 12 52 26 51 11 35 7 34 23 32 48 72 63 95 40"/></svg>
        </h1>
        <p>Make a card, a 3D story or a whole wedding set. Share on WhatsApp and collect family RSVPs in English or Tamil.</p>
        <div className="inv-links">
          <Link className="inv-primary" href="/showcase">Explore templates <ArrowRight size={18}/></Link>
          <Link className="inv-secondary" href="/unbox"><Play size={15} fill="currentColor"/> Open 3D invite</Link>
        </div>
        <small>Free downloads · No watermark · No signup to design</small>
      </div>
      <motion.div className="inv-carousel" style={{y:reduced?0:parallax}} role="region" aria-label="Featured invitations" aria-roledescription="carousel" onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)}>
        <motion.div className="house-angle" style={{rotateX:tiltX,rotateY:tiltY,transformStyle:"preserve-3d"}} onPointerMove={e=>{
          if(e.pointerType!=="mouse"||reduced)return;
          const box=e.currentTarget.getBoundingClientRect();
          ry.set(((e.clientX-box.left)/box.width-.5)*19);
          rx.set((.5-(e.clientY-box.top)/box.height)*13);
        }} onPointerLeave={()=>{rx.set(0);ry.set(0)}}>
        <div className="inv-fan" onTouchStart={e=>{start.current=e.touches[0]?.clientX??null}} onTouchEnd={e=>{
          const dx=(e.changedTouches[0]?.clientX??0)-(start.current??0);
          if(start.current!==null&&Math.abs(dx)>42)turn(dx<0?1:-1);start.current=null;
        }}>
          {order.map((edition,i)=>{
            const [id,name]=editions[edition]!;
            const position=(i-at+order.length)%order.length;
            const offset=position===order.length-1?-1:position;
            const away=offset>1;
            return <Link key={id} href={"/studio?template="+id} prefetch={false} onFocus={()=>pause(true)}
              className={"inv-print "+(away?"away":offset===0?"front":offset<0?"left":"right")}
              tabIndex={away?-1:0} aria-hidden={away} aria-label={(offset===0?"Personalise ":"Preview ")+name}
              onClick={e=>{if(offset){e.preventDefault();turn(offset)}}}>
              <Specimen id={id} category={occasion(id)}/>
            </Link>
          })}
        </div>
        </motion.div>
        <div className="inv-controls">
          <button aria-label="Previous invitation" onClick={()=>turn(-1)}><ChevronLeft size={17}/></button>
          <span aria-live={paused?"polite":"off"}>{editions[order[at]!]![1]}</span>
          <button aria-label="Next invitation" onClick={()=>turn(1)}><ChevronRight size={17}/></button>
          {!reduced&&<button aria-label={paused?"Play carousel":"Pause carousel"} onClick={()=>pause(!paused)}>{paused?<Play size={13}/>:<Pause size={13}/>}</button>}
        </div>
      </motion.div>
    </div>
  </section>
}
