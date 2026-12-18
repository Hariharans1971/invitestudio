"use client";
import {prepareImage,writeTransfer} from "@/lib/transfer";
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
import {colors,design,styles,linesOf} from "@/lib/press";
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
  const [panel,open]=useState("Design");
  const [last,remember]=useState<InvitationContent|null>(null);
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
    setFile(null);remember(card);tell("");setCard({...card,...patch});
  }
  const [busy,lock]=useState(false);
  async function publish(){
    if(busy)return;
    lock(true);
    try{
      const key=crypto.randomUUID();
      const picture=image?await prepareImage(card.appearance.templateId,image.url,image.crop):undefined;
      writeTransfer(key,{content:{...card,title:card.title||card.names.en},image:picture,created:Date.now()});
      const target="/create?transfer="+key;
      router.push(status==="authenticated"?target:"/auth?mode=signup&next="+encodeURIComponent(target));
    }catch{lock(false);tell("Could not transfer this card. Allow browser storage or try a smaller image.")}
  }
  async function copy(){
    const parts=card.ceremonies.map((e,i)=>[linesOf(card,"en",i)[0],linesOf(card,"en",i)[3],linesOf(card,"en",i)[4],card.venues.find(v=>v.id===e.venueId)?.address,card.venues.find(v=>v.id===e.venueId)?.mapLink].filter(Boolean).join(" - "));
    try{await navigator.clipboard.writeText([card.names.en,card.familyLines[0]?.en,...parts].filter(Boolean).join("\n"));tell("Invitation copied")}
    catch{tell("Clipboard unavailable - download your card instead")}
  }
  const index=card.ceremonies[page]?page:0;
  return <><AnimatedHeader/><main className="press-wrap" id="main-content">
    <div className="press-tools"><h1>Free card studio</h1>
      <div className="press-filters"><button disabled={!last} onClick={()=>{if(last){setFile(null);remember(card);setCard(last)}}}>Undo / redo</button>
      <button onClick={copy}>Copy for WhatsApp</button>
      <button className="press-cta" disabled={busy} onClick={publish}>{busy?"Preparing…":"Continue to live RSVP - ₹99 test"}</button></div></div>
    {notice&&<p role="status">{notice}</p>}
    <div className="press-desk">
      <div className="press-stage">
        <p>Tap any line to edit it</p>
        <GreetingCard localPhoto={image?.url} crop={image?.crop} content={card} template={null} editable onEditContent={update} onPage={i=>{select(i);setFile(null)}} page={index}/>
        <div className="press-filters">{(["png","jpeg","print"] as const).map(f=><button key={f} onClick={()=>void exportInvitationImage(card,ink,f,"en",index,image?.url,image?.crop).then(result=>{if(result)setFile(result)})}>{f==="print"?"Print / PDF":f==="png"?"Download PNG":"Download JPG"}</button>)}</div>
        {file&&<p role="status">Card ready - <a className="underline" download={file.name} href={file.url}>Save {file.name}</a></p>}
        <p>Free - no watermark{card.ceremonies.length>1?" - exports the selected ceremony":""}</p>
      </div>
      <section><div className="press-filters">{["Design","Photo","Schedule","Venue"].map(x=><button key={x} aria-pressed={panel===x} onClick={()=>open(x)}>{x}</button>)}</div>
      {panel==="Design"?<>
        <h3>Colour - {ink.name}</h3>
        <div className="press-swatches">{DESIGNER_PALETTES.map(({id})=>{
          const p=colors(templateId,id);
          return <button key={id} aria-label={p.name} title={p.name} aria-pressed={id===paletteId} style={{background:"linear-gradient(125deg,"+p.bg+" 52%,"+p.accent+" 52%)"}} onClick={()=>update({appearance:{...card.appearance,paletteId:id}})}/>
        })}</div>
        <h3>Try another design</h3><p>Your wording stays on the card</p>
        <div className="press-options">{list.map(t=><button key={t.id} aria-pressed={templateId===t.id} onClick={()=>update({category:t.category,appearance:{...card.appearance,templateId:t.id,paletteId:"default"}})}>
          <Specimen {...t}/>{styles[design(t.id)]} - {t.category.replaceAll("-"," ")}
        </button>)}</div>
      </>:panel==="Photo"?<PhotoChoice image={image} set={v=>{setImage(v);setFile(null)}}/>:panel==="Schedule"?<SchedulePanel content={card} update={update}/>:<VenuesPanel content={card} update={update}/>}
      </section>
    </div>
  </main></>
}
export default function StudioPage(){return <Suspense><Studio/></Suspense>}
