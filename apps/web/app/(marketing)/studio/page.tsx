"use client";
import {ChevronDown,Undo2,Redo2,Download,Eye,Save} from "lucide-react";
import type {ReactNode} from "react";
import {occasion,editionIds} from "@/lib/heritage";
import {applyHeading,readHeading} from "@/lib/heading";
import {review} from "@/lib/review";
import {folios} from "@/lib/folio";
import {StoryButton} from "@/components/Story";
import {DetailsPanel} from "@/components/editor/DetailsPanel";
import {editCard,shareText} from "@/lib/wording";
import {TripPlan} from "@/components/TripPlan";
import {center} from "@/lib/photography";
import {prepareImage,writeTransfer,readTransfer} from "@/lib/transfer";
import {PhotoChoice,type LocalPhoto} from "@/components/editor/PhotoChoice";
import {Suspense,useEffect,useRef,useState} from "react";
import {useRouter,useSearchParams} from "next/navigation";
import {api,type InvitationContent} from "@/lib/api";
import {AnimatedHeader} from "@/components/marketing/AnimatedHeader";
import {GreetingCard} from "@/components/card/GreetingCard";
import {emptyContent} from "@/components/editor/types";
import {LetterButton} from "@/components/unbox/Letter";
import {PalaceButton} from "@/components/PalaceButton";
import {SchedulePanel} from "@/components/editor/SchedulePanel";
import {VenuesPanel} from "@/components/editor/VenuesPanel";
import {starters,Specimen,catalogue} from "@/components/PressLibrary";
import {colors,design,styles} from "@/lib/press";
import {DESIGNER_PALETTES} from "@/lib/palettes";
import {exportInvitationImage,printSuite,exportSet} from "@/lib/export-card";
import {useAuth} from "@/providers/AuthProvider";

function Tools({title,children}:{title:"Save"|"Preview"|"Download";children:ReactNode}){
  const box=useRef<HTMLDetailsElement>(null);
  const Icon=title==="Preview"?Eye:title==="Save"?Save:Download;
  useEffect(()=>{
    const el=box.current!;
    function close(e:Event){
      if(el.open&&!el.contains(e.target as Node)&&!el.querySelector("dialog[open]"))el.open=false;
    }
    document.addEventListener("pointerdown",close);
    document.addEventListener("focusin",close);
    return ()=>{document.removeEventListener("pointerdown",close);document.removeEventListener("focusin",close)};
  },[]);
  return <details ref={box} className="studio-tools" onKeyDown={e=>{
    if(e.key==="Escape"&&!box.current?.querySelector("dialog[open]")){
      box.current!.open=false;box.current!.querySelector("summary")?.focus();
    }
  }}>
    <summary><Icon size={17}/>{title}<ChevronDown size={15}/></summary>
    <div onClick={e=>{if(title!=="Preview"&&(e.target as Element).closest("button"))box.current!.open=false}}>{children}</div>
  </details>
}

function fresh(id:string){
  const c=emptyContent(occasion(id),id);
  c.venues=[{id:"v1",name:{en:"",ta:""},address:"",mapLink:""}];
  c.ceremonies=[{id:"c1",name:{en:"",ta:""},date:"",startTime:"",endTime:"",endsNextDay:false,venueId:"v1"}];
  return c;
}
function Studio(){
  const router=useRouter();
  const {status}=useAuth();
  const params=useSearchParams();
  const initial=params.get("template")||"wedding-05";
  const motion=params.get("motion");
  const treatment=motion==="palace"||motion==="deck"||motion==="foil"||motion==="ripple"?motion:undefined;
  const personal=params.get("personal")==="1";
  const shared=params.get("heading")==="1";
  const [viewLang,switchLang]=useState<"en"|"ta">("en");
  const [today,date]=useState("");
  useEffect(()=>{const now=new Date();date(new Date(+now-now.getTimezoneOffset()*60000).toISOString().slice(0,10))},[]);
  const [list,setList]=useState(starters);
  const [card,setCard]=useState(()=>fresh(initial));
  const lang=card.languages.length===1?card.languages[0]!:viewLang;
  useEffect(()=>{
    if(shared){
      const name=readHeading();
      if(name)setCard(prev=>applyHeading(prev,name));
      return;
    }
    if(!personal)return;
    try{
      const text=sessionStorage.getItem("inv-preview:"+initial);
      if(text)setCard(prev=>applyHeading(prev,text));
    }catch{}
  },[initial,personal,shared]);
  const [image,setImage]=useState<LocalPhoto>();
  useEffect(()=>{const url=image?.url;return ()=>{if(url)URL.revokeObjectURL(url)}},[image?.url]);
  const [file,setFile]=useState<{url:string;name:string;blob:Blob}|null>(null);
  const [page,select]=useState(0);
  const exportId=useRef(0);
  useEffect(()=>{exportId.current++},[card,image,page,lang]);
  useEffect(()=>()=>{if(file)URL.revokeObjectURL(file.url)},[file]);
  const [notice,tell]=useState("");
  const setId=params.get("set");
  useEffect(()=>{
    if(!setId)return;
    try{
      const {content}=readTransfer("set-"+setId);
      if(content.appearance.templateId!==initial)throw Error();
      setCard(content);
      tell(params.get("proof")==="1"?"Design ready. Review your details and add a start time.":"Matching set ready. Review suggested times in Schedule and add your venue.");
    }catch{tell("This set expired or belongs to a different tab. Start a new set from the home page.")}
  },[setId,initial,params]);
  const [panel,open]=useState(initial.startsWith("birthday-")||editionIds.includes(initial)||personal?"Wording":"Design");
  const [past,remember]=useState<InvitationContent[]>([]);
  const [future,redo]=useState<InvitationContent[]>([]);
  const [saved,available]=useState(false);
  useEffect(()=>{try{available(!!readTransfer("studio"))}catch{available(false)}},[]);
  function travel(back:boolean){
    const next=(back?past:future).at(-1);if(!next)return;
    if(back){remember(past.slice(0,-1));redo([...future,card])}
    else{redo(future.slice(0,-1));remember([...past,card])}
    setCard(next);select(i=>next.ceremonies[i]?i:0);setFile(null);tell("");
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
    if((past.length||image||card.names.en||card.names.ta||setId)&&!confirm("Replace the current card with your saved draft?"))return;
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
  const checks=review(card,today);
  const preview=panel==="Guest view";
  const [filter,filterBy]=useState("");
  const [sharing,canShare]=useState(false);
  useEffect(()=>canShare(typeof navigator.share==="function"),[]);
  function showPanel(name:string){
    open(name);
    if(window.matchMedia("(max-width:800px)").matches)
      requestAnimationFrame(()=>document.getElementById("studio-controls")?.scrollIntoView({block:"start"}));
  }
  async function shareFile(){
    if(!file)return;
    try{
      const blob=file.blob;
      const files=[new File([blob],file.name,{type:blob.type})];
      if(!navigator.canShare?.({files})){tell("Use your downloaded image to share in this browser");return}
      await navigator.share({files,title:card.names.en,text:shareText(card,lang)});
    }catch(err){if((err as Error).name!=="AbortError")tell("Share the downloaded image from your device")}
  }
  useEffect(()=>{
    let live=true;
    void api.showcaseTemplates().then(({templates})=>{
      if(!live||!templates.length)return;
      setList(catalogue(templates));
      setCard(prev=>{const category=templates.find(t=>t.id===prev.appearance.templateId)?.category;return category&&category!==prev.category?{...prev,category}:prev});
    }).catch(()=>{if(live)tell("Showing built-in templates while the catalogue reconnects")});
    return ()=>{live=false}
  },[]);
  function update(patch:Partial<InvitationContent>){
    if(patch.ceremonies)select(i=>Math.max(0,patch.ceremonies!.findIndex(c=>c.id===card.ceremonies[i]?.id)));
    setFile(null);remember([...past.slice(-59),card]);redo([]);tell("");setCard(editCard(card,patch));
  }
  const [busy,lock]=useState(false);
  async function publish(saveOnly=false){
    if(busy)return;
    if(!saveOnly&&!(card.names.en.trim()||card.names.ta?.trim())){showPanel("Wording");tell("Add a headline before setting up RSVP");return}
    lock(true);
    try{
      const key=crypto.randomUUID();
      const picture=image?await prepareImage(card.appearance.templateId,image.url,image.crop):undefined;
      const content=card.ceremonies.length===1&&!card.ceremonies[0]?.name.en.trim()
        ?{...card,ceremonies:card.ceremonies.map(e=>({...e,name:{...e.name,en:card.category.replaceAll("-"," ").replace(/^./,s=>s.toUpperCase())}}))}:card;
      writeTransfer(key,{content,image:picture,created:Date.now()});
      const target="/create?transfer="+key+(saveOnly?"&save=1":"");
      router.push(status==="authenticated"?target:(saveOnly?"/auth?next=":"/auth?mode=signup&next=")+encodeURIComponent(target));
    }catch{lock(false);tell("Could not transfer this card. Allow browser storage or try a smaller image.")}
  }
  async function copy(){
    if(!(card.names.en.trim()||card.names.ta?.trim())){tell("Add a headline before copying");return}
    try{await navigator.clipboard.writeText(shareText(card,lang));tell("Invitation copied")}
    catch{tell("Clipboard unavailable - download your card instead")}
  }
  const index=card.ceremonies[page]?page:0;
  return <><AnimatedHeader/><main className="press-wrap maker" id="main-content">
    <div className="press-tools"><div><h1>{styles[design(templateId)]}</h1><span className="maker-sub">{card.category.replaceAll("-"," ")} invitation</span></div>
      <div className="press-filters"><button aria-label="Undo" title="Undo" disabled={!past.length} onClick={()=>travel(true)}><Undo2 size={16}/></button>
      <button aria-label="Redo" title="Redo" disabled={!future.length} onClick={()=>travel(false)}><Redo2 size={16}/></button>
      <Tools title="Save">
      <button onClick={saveDraft}>Save in tab</button>
      <button disabled={busy} onClick={()=>void publish(true)}>{status==="authenticated"?"Save to account":"Sign in & save"}</button>
      {saved&&<button onClick={restore}>Restore draft</button>}</Tools>
      <button aria-pressed={preview} onClick={()=>showPanel(preview?"Wording":"Guest view")}>{preview?"Back to editing":"Review & share"}</button>
      </div></div>
    {notice&&<p role="status">{notice}</p>}
    <div className="press-desk">
      <div className="press-stage">
        <p>{preview?"Guest preview":"Tap any line to edit it"}</p>
        <div className="inv-languages">
          <label>Card language<select value={card.languages.join(",")} onChange={e=>{
            const value=e.target.value;
            update({languages:value==="en,ta"?["en","ta"]:value==="ta"?["ta"]:["en"]});
            switchLang(value==="ta"?"ta":"en");
          }}><option value="en">English</option><option value="ta">தமிழ்</option><option value="en,ta">English + தமிழ்</option></select></label>
          {card.languages.length===2&&<label>Preview & export<select value={lang} onChange={e=>{switchLang(e.target.value==="ta"?"ta":"en");setFile(null)}}><option value="en">English</option><option value="ta">தமிழ்</option></select></label>}
        </div>
        <GreetingCard language={lang} localPhoto={image?.url} crop={image?.crop} content={card} template={null} editable={!preview} onEditContent={update} onPage={i=>{select(i);setFile(null)}} page={index}/>
        
        <div className="press-filters maker-exports"><Tools title="Preview"><LetterButton content={card} lang={lang} photo={image?.url} crop={image?.crop}/><PalaceButton card={card} lang={lang} photo={image?.url} crop={image?.crop}/><StoryButton initialStyle={treatment} lang={lang} content={card} local={image?.url} crop={image?.crop}/></Tools><Tools title="Download">{(["png","jpeg","print"] as const).map(f=><button key={f} onClick={()=>{tell("");const id=++exportId.current;void exportInvitationImage(card,ink,f,lang,index,image?.url,image?.crop,tell).then(result=>{if(result){if(exportId.current===id)setFile(result);else URL.revokeObjectURL(result.url)}})}}>{f==="print"?"Print / PDF":f==="png"?"Download PNG":"Download JPG"}</button>)}
        {card.ceremonies.length*card.languages.length>1&&<>
        <button onClick={async()=>{
          const id=++exportId.current;tell("Preparing all cards…");
          try{
            const result=await exportSet(card,image?.url,image?.crop);
            if(id===exportId.current){setFile(result);tell("")}
            else URL.revokeObjectURL(result.url);
          }catch(err){tell(err instanceof Error?err.message:"Use Print all to save this set.")}
        }}>All cards in one image</button>
        <button onClick={()=>{tell("");void printSuite(card,image?.url,image?.crop).catch(e=>tell(e instanceof Error?e.message:"Check your photo and try again"))}}>Print all ({card.ceremonies.length*card.languages.length} pages)</button></>}</Tools></div>
        {file&&<p role="status">Card ready - <a className="underline" download={file.name} href={file.url}>Save {file.name}</a>{sharing&&<button className="ml-3 underline" onClick={shareFile}>Share image</button>}</p>}
        {card.ceremonies.length>1&&<p>Single cards use the selected ceremony.</p>}
      </div>
      <section id="studio-controls"><div className="maker-tabs">{["Wording","Design","Photo","Schedule","Venue"].map(x=><button key={x} aria-pressed={panel===x} onClick={()=>showPanel(x)}>{x}</button>)}</div>
      {panel==="Wording"?<DetailsPanel content={card} update={update}/>:panel==="Design"?<>
        {editionIds.includes(templateId)&&<><h3>Headline style</h3><div className="inv-type">{["default","classic"].map(font=><button key={font} aria-pressed={card.appearance.typographyId===font} onClick={()=>update({appearance:{...card.appearance,typographyId:font}})}>{font==="classic"?"Classic serif":"Calligraphy"}</button>)}</div></>}
        <h3>{folios.includes(templateId)?"Text colour":"Palette"} - {ink.name}</h3>
        <div className="press-swatches">{DESIGNER_PALETTES.map(({id})=>{
          const p=colors(templateId,id);
          return <button key={id} aria-label={p.name} title={p.name} aria-pressed={id===paletteId} style={{background:folios.includes(templateId)?p.fg:"linear-gradient(125deg,"+p.bg+" 52%,"+p.accent+" 52%)"}} onClick={()=>update({appearance:{...card.appearance,paletteId:id}})}/>
        })}</div>
        <div className="maker-select"><h3>Try another design</h3><select aria-label="Filter by occasion" value={filter} onChange={e=>filterBy(e.target.value)}><option value="">All occasions</option>{[...new Set(list.map(t=>t.category))].map(x=><option key={x} value={x}>{x.replaceAll("-"," ")}</option>)}</select></div><p>Keep your wording and photo when switching designs.</p>
        <div className="press-options">{list.filter(t=>!filter||t.category===filter).sort((a,b)=>Number(b.category===card.category)-Number(a.category===card.category)).map(t=><button key={t.id} aria-pressed={templateId===t.id} onClick={()=>{update({category:t.category,appearance:{...card.appearance,templateId:t.id,paletteId:"default"}});if(t.category==="birthday"&&card.category!=="birthday")open("Wording")}}>
          <Specimen {...t}/>{styles[design(t.id)]} - {t.category.replaceAll("-"," ")}
        </button>)}</div>
      </>:preview?<div className="maker-review">
        <h2>Before you share</h2>
        {checks.length?<><p>Check these details, or skip any you don’t need.</p>
        {checks.map((c,i)=><button key={i} onClick={()=>{select(c.index);setFile(null);showPanel(c.panel)}}>{c.message}<span>{c.panel} →</span></button>)}</>:<p>Headline, schedule and location are filled in.</p>}
        <button className="press-cta" disabled={busy} onClick={()=>void publish()}>{busy?"Preparing…":"Publish with RSVP · ₹99 test"}</button>
        <h3>WhatsApp message</h3>
        <p className="maker-message">{shareText(card,lang)||"Your invitation text will appear here"}</p>
        <button className="press-cta" onClick={copy}>Copy for WhatsApp</button>
        <TripPlan content={card} lang={lang} scope="preview"/>
      </div>:panel==="Photo"?<PhotoChoice image={image} set={v=>{setImage(v);setFile(null);tell("")}}/>:panel==="Schedule"?<SchedulePanel content={card} update={update}/>:<VenuesPanel content={card} update={update}/>}
      </section>
    </div>
  </main></>
}
export default function StudioPage(){return <Suspense><Studio/></Suspense>}
