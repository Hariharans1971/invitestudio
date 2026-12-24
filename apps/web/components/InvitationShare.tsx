"use client";
import {useState,useEffect} from "react";
import QRCode from "qrcode";
import {api,type InvitationContent} from "@/lib/api";
import {invitationUrl,shareLink,type View} from "@/lib/invite-link";
import {StoryButton} from "./Story";
import {colors} from "@/lib/press";
import {exportInvitationImage} from "@/lib/export-card";

export function InvitationShare({slug,id,title}:{slug:string;id:string;title:string}){
  const [view,setView]=useState<View>("card");
  const [origin,setOrigin]=useState("");
  const [qr,setQR]=useState("");
  const [message,notice]=useState("");
  const [content,setContent]=useState<InvitationContent>();
  const [index,select]=useState(0);
  const [native,setNative]=useState(false);
  useEffect(()=>{
    let live=true;setOrigin(window.location.origin);setNative(typeof navigator.share==="function");
    api.getInvitation(id).then(({invitation})=>{if(live)setContent(invitation.content)}).catch(()=>{});
    return ()=>{live=false};
  },[id]);
  const url=origin?invitationUrl(slug,view,origin):"";
  useEffect(()=>{
    if(!url)return;
    let live=true;
    QRCode.toDataURL(url,{width:360,margin:3,color:{dark:"#241427",light:"#ffffff"}})
      .then(value=>{if(live)setQR(value)}).catch(()=>{if(live)setQR("")});
    return ()=>{live=false};
  },[url]);
  if(!url)return null;
  async function copy(){
    try{await navigator.clipboard.writeText(url);notice("Link copied - includes the card and 3D video")}
    catch{window.prompt("Copy invitation link",url)}
  }
  return <section className="invite-share" id="share">
    <h2>Share your invitation</h2>
    <p>One link includes the card, 3D video and RSVP. Choose what guests see first.</p>
    <div className="invite-actions" role="group" aria-label="Start invitation with">
      {(["card","video","palace","dusk","envelope"] as const).map(v=><button key={v} aria-pressed={view===v} onClick={()=>{if(view!==v){setQR("");setView(v);notice("")}}}>{v==="card"?"Card first":v==="video"?"Video first":v==="palace"?"Day palace":v==="dusk"?"Night palace":"Wax seal"}</button>)}
    </div>
    <div className="invite-send">
      <div>
        <input aria-label="Guest link" readOnly value={url} onFocus={e=>e.target.select()}/>
        <div className="invite-actions">
          <button className="invite-primary" onClick={copy}>Copy link</button>
          <a target="_blank" rel="noopener noreferrer" href={"https://wa.me/?text="+encodeURIComponent("You’re invited to "+title+"!\nView the card, watch the 3D video and RSVP\n"+url)}>Share on WhatsApp</a>
          {native&&<button onClick={()=>void shareLink(url,title).then(notice)}>Share link</button>}
          <a target="_blank" rel="noopener noreferrer" href={url}>Open invitation ↗</a>
        </div>
        <p role="status">{message}</p>
      </div>
      {qr&&<a href={qr} download={"invitation-"+view+"-qr.png"}><img src={qr} width="112" height="112" alt={view+" first invitation QR"}/>Download QR</a>}
    </div>
    {content&&<><h3>Send files separately</h3><div className="invite-actions">
      {content.ceremonies.length>1&&<select aria-label="Card event" value={index} onChange={e=>select(Number(e.target.value))}>{content.ceremonies.map((e,i)=><option value={i} key={e.id}>{e.name.en||e.name.ta||"Event "+(i+1)}</option>)}</select>}
      <button onClick={()=>void exportInvitationImage(content,colors(content.appearance.templateId,content.appearance.paletteId),"png",content.languages[0]||"en",index)}>Download card</button>
      <StoryButton content={content} lang={content.languages[0]}/>
    </div><p>Only the link includes live updates and RSVP. Anyone with a file can view it.</p></>}
  </section>
}