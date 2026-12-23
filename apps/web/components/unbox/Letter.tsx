"use client";
import {useEffect,useRef,useState,type ReactNode} from "react";
import {RotateCcw,X} from "lucide-react";
import {GreetingCard} from "@/components/card/GreetingCard";
import type {InvitationContent} from "@/lib/api";
import type {Crop} from "@/lib/photography";
import "./letter.css";

export function Letter({children,open,toggle,ta=false,color="berry",onFlip}:{children:ReactNode;open:boolean;toggle:()=>void;ta?:boolean;color?:string;onFlip?:()=>void}){
  return <div className="seal-stage" data-ink={color} data-open={open}>
    <div className="seal-aura" aria-hidden="true"/>
    <div className="seal-back"/>
    <div className="seal-top" aria-hidden="true"><div/><span/></div>
    <div className="seal-paper" inert={!open} onClick={open?onFlip:undefined}>{children}</div>
    <div className="seal-front" aria-hidden="true"><div/><div/><div/></div>
    <button type="button" className="seal-wax" disabled={open} aria-label={ta?"அழைப்பிதழைத் திறக்கவும்":"Break the seal"} onClick={toggle}>
      <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><circle cx="32" cy="32" r="28"/><circle cx="32" cy="32" r="24" strokeWidth=".6"/>
        <path d="M32 48Q13 31 32 13q19 18 0 35ZM32 48Q12 45 14 25q16 5 18 23Zm0 0q20-3 18-23-16 5-18 23Z"/></svg>
    </button>
    {open&&<div className="letter-confetti" aria-hidden="true">{Array.from({length:24},(_,i)=><i key={i} style={{left:(i*53%120-10)+"%",animationDelay:(i%9)*.1+.55+"s"}}/>)}</div>}
  </div>
}

export function LetterModal({content,lang,photo,crop,guest=false,close}:{content:InvitationContent;lang:"en"|"ta";photo?:string;crop?:Crop;guest?:boolean;close:()=>void}){
  const box=useRef<HTMLDialogElement>(null);
  const [open,set]=useState(false);
  const ta=lang==="ta";
  useEffect(()=>{const el=box.current!;el.showModal();return ()=>el.close()},[]);
  return <dialog ref={box} className="seal-modal" aria-label={ta?"அழைப்பிதழ்":"Envelope preview"} onCancel={e=>{e.preventDefault();close()}}>
    <div className="seal-inner">
      <button className="seal-skip" type="button" onClick={close}>{guest?(ta?"அழைப்பிதழைப் பார்க்க":"View card & RSVP"):(ta?"மூடு":"Back to editing")} <X size={18}/></button>
      <h2>{content.names[lang]||content.names.en||content.names.ta||(ta?"வருக":"You’re invited")}</h2>
      <Letter key={open?"live":"ready"} open={open} toggle={()=>set(true)} ta={ta}>
        <GreetingCard language={lang} content={content} localPhoto={photo} crop={crop} template={null} page={0}/>
      </Letter>
      <div className="seal-buttons">
        {!open?<button className="inv-primary" onClick={()=>set(true)}>{ta?"திறக்கவும்":"Open envelope"}</button>:<>
          <button onClick={()=>set(false)} aria-label="Replay envelope"><RotateCcw size={20}/></button>
          <button className="inv-primary" onClick={close}>{guest?(ta?"நிகழ்ச்சி விவரங்கள்":"See details & RSVP"):(ta?"மூடு":"Continue editing")}</button>
        </>}
      </div>
    </div>
  </dialog>
}
export function LetterButton(props:Omit<Parameters<typeof LetterModal>[0],"close">){
  const [show,set]=useState(false);
  return <><button type="button" onClick={()=>set(true)}>3D envelope</button>{show&&<LetterModal {...props} close={()=>set(false)}/>}</>
}
