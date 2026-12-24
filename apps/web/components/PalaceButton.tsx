"use client";
import {useRef,useState} from "react";
import type {InvitationContent} from "@/lib/api";
import type {Crop} from "@/lib/photography";
import {ScrollEntranceDoors} from "./marketing/ScrollEntranceDoors";
import {GreetingCard} from "./card/GreetingCard";

export function PalaceButton({card,lang,photo,crop}:{card:InvitationContent;lang:"en"|"ta";photo?:string;crop?:Crop}){
  const dialog=useRef<HTMLDialogElement>(null);
  const [show,toggle]=useState(false);
  return <><button onClick={()=>{toggle(true);dialog.current?.showModal();dialog.current?.scrollTo(0,0)}}>Palace reveal</button>
    <dialog ref={dialog} className="gate-preview" onClose={()=>toggle(false)} aria-label="Palace invitation preview">
      {show&&<ScrollEntranceDoors night guest={card.names[lang]||card.names.en||card.names.ta||""} ta={lang==="ta"} inside>
        <section className="gate-paper">
          <GreetingCard language={lang} localPhoto={photo} crop={crop} content={card} template={null}/>
          <button onClick={()=>dialog.current?.scrollTo({top:0,behavior:"smooth"})}>Replay entrance</button>
        </section>
      </ScrollEntranceDoors>}
      <button className="gate-close" autoFocus onClick={()=>dialog.current?.close()}>Back to editing ×</button>
    </dialog>
  </>
}
