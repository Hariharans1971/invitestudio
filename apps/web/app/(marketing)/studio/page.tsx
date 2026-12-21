"use client";
import {StoryButton} from "@/components/Story";
import {DetailsPanel} from "@/components/editor/DetailsPanel";
import {editCard,shareText} from "@/lib/wording";
import {TripPlan} from "@/components/TripPlan";
import {center} from "@/lib/photography";
import {prepareImage,writeTransfer,readTransfer} from "@/lib/transfer";
import {PhotoChoice,type LocalPhoto} from "@/components/editor/PhotoChoice";
import {Suspense,useEffect,useState} from "react";
import {useRouter,useSearchParams} from "next/navigation";
import {api,type InvitationContent} from "@/lib/api";
import {AnimatedHeader} from "@/components/marketing/AnimatedHeader";
import {GreetingCard} from "@/components/card/GreetingCard";
import {emptyContent} from "@/components/editor/types";
import {SchedulePanel} from "@/components/editor/SchedulePanel";
import {VenuesPanel} from "@/components/editor/VenuesPanel";
import {starters,Specimen,catalogue} from "@/components/PressLibrary";
import {colors,design,styles} from "@/lib/press";
import {DESIGNER_PALETTES} from "@/lib/palettes";
import {exportInvitationImage} from "@/lib/export-card";
import {useAuth} from "@/providers/AuthProvider";

function fresh(id:string){
  const c=emptyContent(id.split("-")[0]!,id);
  c.venues=[{id:"v1",name:{en:"",ta:""},address:"",mapLink:""}];
  c.ceremonies=[{id:"c1",name:{en:"",ta:""},date:"",startTime:"",endTime:"",endsNextDay:false,venueId:"v1"}];
  return c;
}
function Studio(){
  const router=useRouter();
  const {status}=useAuth();
  const initial=useSearchParams().get("template")||"wedding-05";
  const [list,setList]=useState(starters);
  const [card,setCard]=useState(()=>fresh(initial));
  const [image,setImage]=useState<LocalPhoto>();
  useEffect(()=>{const url=image?.url;return ()=>{if(url)URL.revokeObjectURL(url)}},[image?.url]);
  const [file,setFile]=useState<{url:string;name:string}|null>(null);
  const [notice,tell]=useState("");
  const [page,select]=useState(0);
  const [panel,open]=useState(initial.startsWith("birthday-")?"Wording":"Design");
  const [past,remember]=useState<InvitationContent[]>([]);
  const [future,redo]=useState<InvitationContent[]>([]);
  const [saved,available]=useState(false);
  useEffect(()=>{try{available(!!readTransfer("studio"))}catch{available(false)}},[]);
  function travel(back:boolean){
    const next=(back?past:future).at(-1);if(!next)return;
    if(back){remember(past.slice(0,-1));redo([...future,card])}
    else{redo(future.slice(0,-1));remember([...past,card])}
    setCard(next);setFile(null);tell("");
  }
  async function saveDraft(){
    if(saved&&!confirm("Replace the draft saved in this tab?"))return;
    try{
      const picture=image?await prepareImage(card.appearance.templateId,image.url,image.crop):undefined;
      writeTransfer("studio",{content:card,image:picture,created:Date.now()});
      available(true);tell("Saved in this tab for up to 24 hours, including your current crop");
    }catch{tell("Unable to save in this tab. Allow storage or use a smaller picture.")}
  }
  async function restore(){
    if((past.length||image||card.names.en)&&!confirm("Replace the current card with your saved draft?"))return;
    try{
      const draft=readTransfer("studio");
      let photo:LocalPhoto|undefined;
      if(draft.image){
        const img=new Image();img.src=draft.image;await img.decode();
        photo={url:draft.image,w:img.naturalWidth,h:img.naturalHeight,crop:center};
      }
      setImage(photo);setCard(draft.content);select(0);remember([]);redo([]);setFile(null);tell("Draft restored");
    }catch{tell("Draft expired or unavailable")}
  }
  const {templateId,paletteId}=card.appearance;
  const ink=colors(templateId,paletteId);
  useEffect(()=>{
    let live=true;
    void api.showcaseTemplates().then(({templates})=>{
      if(!live||!templates.length)return;
      setList(catalogue(templates));
      setCard(prev=>({...prev,category:templates.find(t=>t.id===prev.appearance.templateId)?.category??prev.category}));
    }).catch(()=>{if(live)tell("Showing built-in templates while the catalogue reconnects")});
    return ()=>{live=false}
  },[]);
  function update(patch:Partial<InvitationContent>){
    setFile(null);remember([...past.slice(-59),card]);redo([]);tell("");setCard(editCard(card,patch));
  }
  const [busy,lock]=useState(false);
  async function publish(){
    if(busy)return;
    lock(true);
    try{
      const key=crypto.randomUUID();
      const picture=image?await prepareImage(card.appearance.templateId,image.url,image.crop):undefined;
      const content=card.category==="birthday"&&card.ceremonies.length===1&&!card.ceremonies[0]?.name.en.trim()
        ?{...card,ceremonies:card.ceremonies.map(e=>({...e,name:{...e.name,en:"Birthday"}}))}:card;
      writeTransfer(key,{content,image:picture,created:Date.now()});
      const target="/create?transfer="+key;
      router.push(status==="authenticated"?target:"/auth?mode=signup&next="+encodeURIComponent(target));
    }catch{lock(false);tell("Could not transfer this card. Allow browser storage or try a smaller image.")}
  }
  async function copy(){
    if(!card.names.en.trim()){tell("Add a headline before copying");return}
    try{await navigator.clipboard.writeText(shareText(card));tell("Invitation copied")}
    catch{tell("Clipboard unavailable - download your card instead")}
  }
  const index=card.ceremonies[page]?page:0;
  return <><AnimatedHeader/><main className="press-wrap" id="main-content">
    <div className="press-tools"><h1>Free card studio</h1>
      <div className="press-filters"><button disabled={!past.length} onClick={()=>travel(true)}>Undo</button>
      <button disabled={!future.length} onClick={()=>travel(false)}>Redo</button>
      <button onClick={saveDraft}>Save in tab</button>
      {saved&&<button onClick={restore}>Restore draft</button>}
      <button onClick={copy}>Copy for WhatsApp</button>
      <button className="press-cta" disabled={busy} onClick={publish}>{busy?"Preparing…":"Continue to live RSVP - ₹99 test"}</button></div></div>
    {notice&&<p role="status">{notice}</p>}
    <div className="press-desk">
      <div className="press-stage">
        <p>Tap any line to edit it</p>
        <GreetingCard localPhoto={image?.url} crop={image?.crop} content={card} template={null} editable onEditContent={update} onPage={i=>{select(i);setFile(null)}} page={index}/>
        <StoryButton content={card} local={image?.url} crop={image?.crop}/>
        <div className="press-filters">{(["png","jpeg","print"] as const).map(f=><button key={f} onClick={()=>void exportInvitationImage(card,ink,f,"en",index,image?.url,image?.crop).then(result=>{if(result)setFile(result)})}>{f==="print"?"Print / PDF":f==="png"?"Download PNG":"Download JPG"}</button>)}</div>
        {file&&<p role="status">Card ready - <a className="underline" download={file.name} href={file.url}>Save {file.name}</a></p>}
        <p>Free - no watermark{card.ceremonies.length>1?" - exports the selected ceremony":""}</p>
      </div>
      <section><div className="press-filters">{["Design","Wording","Photo","Schedule","Venue","Guest view"].map(x=><button key={x} aria-pressed={panel===x} onClick={()=>open(x)}>{x}</button>)}</div>
      {panel==="Wording"?<DetailsPanel content={card} update={update}/>:panel==="Design"?<>
        <h3>Colour - {ink.name}</h3>
        <div className="press-swatches">{DESIGNER_PALETTES.map(({id})=>{
          const p=colors(templateId,id);
          return <button key={id} aria-label={p.name} title={p.name} aria-pressed={id===paletteId} style={{background:"linear-gradient(125deg,"+p.bg+" 52%,"+p.accent+" 52%)"}} onClick={()=>update({appearance:{...card.appearance,paletteId:id}})}/>
        })}</div>
        <h3>Try another design</h3><p>Your wording stays on the card</p>
        <div className="press-options">{[...list].sort((a,b)=>Number(b.category===card.category)-Number(a.category===card.category)).map(t=><button key={t.id} aria-pressed={templateId===t.id} onClick={()=>{update({category:t.category,appearance:{...card.appearance,templateId:t.id,paletteId:"default"}});if(t.category==="birthday"&&card.category!=="birthday")open("Wording")}}>
          <Specimen {...t}/>{styles[design(t.id)]} - {t.category.replaceAll("-"," ")}
        </button>)}</div>
      </>:panel==="Guest view"?<><h3>Guest view</h3><GreetingCard content={card} template={null} localPhoto={image?.url} crop={image?.crop} animateReveal/><TripPlan content={card} lang="en" scope="preview"/>{!card.ceremonies.some(e=>e.date&&e.startTime)&&<p>Add a date and time to preview your guest schedule</p>}</>:panel==="Photo"?<PhotoChoice image={image} set={v=>{setImage(v);setFile(null)}}/>:panel==="Schedule"?<SchedulePanel content={card} update={update}/>:<VenuesPanel content={card} update={update}/>}
      </section>
    </div>
  </main></>
}
export default function StudioPage(){return <Suspense><Studio/></Suspense>}
