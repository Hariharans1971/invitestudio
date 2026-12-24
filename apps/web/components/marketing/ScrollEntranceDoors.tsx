"use client";
import {useEffect,useRef,useState,type ReactNode} from "react";
import {ArrowDown,Sun,Moon} from "lucide-react";
import "./palace.css";

function Ornament(){
  return <svg className="gate-ornament" aria-hidden="true" viewBox="0 0 240 56" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round">
    <path d="M2 38h81m74 0h81M120 43Q100 28 120 2q20 26 0 41ZM120 44Q94 44 94 13q16 6 16 16m10 15q26 0 26-31-16 6-16 16M120 44q-28 6-39-15l17 3m22 12q28 6 39-15l-17 3"/>
    <path fill="currentColor" d="m62 35 6 3-6 3-6-3zm116 0 6 3-6 3-6-3zM120 49l3 3-3 3-3-3z"/>
  </svg>
}
const unit=(v:number)=>Math.min(1,Math.max(v,0));
const smooth=(v:number)=>unit(v)**2*(3-2*unit(v));
export function ScrollEntranceDoors({children,guest,ta=false,inside=false,night=false}:{children:ReactNode;guest?:string;ta?:boolean;inside?:boolean;night?:boolean}){
  const [dusk,light]=useState(night);
  const [ready,setReady]=useState(false);
  const track=useRef<HTMLDivElement>(null);
  const stage=useRef<HTMLDivElement>(null);
  const runway=useRef<HTMLDivElement>(null);
  const scene=useRef<HTMLDivElement>(null);
  const content=useRef<HTMLDivElement>(null);
  const isGuest=guest!==undefined;
  useEffect(()=>{
    const root=track.current!,frame=stage.current!,path=runway.current!,art=scene.current!,reveal=content.current!;
    const scroller=inside?root.parentElement!:window;
    let request=0,last=-1;
    function draw(){
      request=0;
      const length=path.offsetHeight;
      const top=inside?root.parentElement!.getBoundingClientRect().top:parseFloat(getComputedStyle(frame).top);
      const progress=length?unit((top-root.getBoundingClientRect().top)/length):1;
      if(last===progress)return;
      last=progress;
      const open=progress>=.94;
      // Guest links are a one-time entrance. Remove the sticky runway before
      // a video dialog or a focus change can scroll the guest behind the doors.
      if(open&&length&&isGuest&&!inside){
        const extra=Math.max(0,-root.getBoundingClientRect().top-length);
        path.hidden=true;
        frame.style.position="static";
        window.scrollTo({top:extra,behavior:"instant"});
      }
      const moveFocus=open&&art.contains(document.activeElement);
      art.inert=open;reveal.inert=!open;
      if(moveFocus)reveal.focus({preventScroll:true});
      art.style.visibility=open?"hidden":"visible";
      frame.style.setProperty("--gate",String(smooth(progress/.83)));
      frame.style.setProperty("--veil",String(1-smooth((progress-.34)/.59)));
      frame.style.setProperty("--words",String(1-smooth(progress/.47)));
      frame.style.setProperty("--fold",String(1-smooth((progress-.43)/.57)));
    }
    const schedule=()=>{if(!request)request=requestAnimationFrame(draw)};
    const observer=new ResizeObserver(schedule);
    observer.observe(path);
    draw();setReady(true);
    scroller.addEventListener("scroll",schedule,{passive:true});
    window.addEventListener("resize",schedule);
    return ()=>{observer.disconnect();cancelAnimationFrame(request);scroller.removeEventListener("scroll",schedule);window.removeEventListener("resize",schedule)};
  },[inside,isGuest]);
  function enter(){
    const root=track.current!,height=runway.current!.offsetHeight;
    const scroller=inside?root.parentElement!:window;
    const offset=inside?root.parentElement!.getBoundingClientRect().top:parseFloat(getComputedStyle(stage.current!).top);
    scroller.scrollBy({top:root.getBoundingClientRect().top+height-offset,behavior:"smooth"});
  }
  return <div className={"gate-track"+(isGuest?" gate-guest":"")} ref={track}>
    <div ref={stage} className="gate-stage">
      <section ref={scene} className="gate-scene" data-night={dusk} aria-label={ta?"அழைப்பிதழ்":"Palace entrance"}>
        <div className="gate-lake"/>
        <div className="gate-petals" aria-hidden="true">{Array.from({length:15},(_,i)=><i key={i} style={{left:(i*37%80+10)+"%",animationDelay:-i*3.7+"s",animationDuration:11+i%7+"s"}}/>)}</div>
        {(!isGuest||inside)&&<button className="gate-sky" onClick={()=>light(!dusk)} aria-label={dusk?"Switch to daylight":"Switch to night"} title={dusk?"Switch to daylight":"Switch to night"}>{dusk?<Sun size={19}/>:<Moon size={19}/>}</button>}
        <div className="gate-letter">
          <Ornament/>
          <h1 lang={ta?"ta":"en"}>{isGuest?(guest||(ta?"வருக":"You’re invited")):<>You’re <em>invited</em></>}</h1>
          <p>{isGuest?(ta?"அன்புடன் அழைக்கிறோம்":"We’d love for you to join us."):"Create a digital invitation that opens like this."}</p>
          <button className="inv-primary" disabled={!ready} onClick={enter}>{ta?"திறக்கவும்":isGuest?"Open invitation":"Scroll to open"}<ArrowDown size={19}/></button>
        </div>
        <div className="gate-wing gate-left"/><div className="gate-wing gate-right"/>
      </section>
      <div ref={content} className="gate-content" tabIndex={-1}>{children}</div>
    </div>
    <div className="gate-path" ref={runway} aria-hidden="true"/>
  </div>
}
