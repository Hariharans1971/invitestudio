"use client";
import {useState,useEffect} from "react";
import Link from "next/link";
import {readHeading} from "@/lib/heading";
import {ProofTable} from "./ProofTable";
import {Eye,Columns2,Lamp,GraduationCap,ArrowRight,Search,Heart,LayoutGrid,HeartHandshake,Cake,House,Baby,PartyPopper,Gem,Flower2,PenLine,X,SlidersHorizontal} from "lucide-react";
import {folios,headlines,phrases} from "@/lib/folio";
import {editions,editionIds,occasion} from "@/lib/heritage";
import {photos} from "@/lib/photography";
import {birthdays} from "@/lib/wording";
import {api} from "@/lib/api";
import {colors,design,ids,styles} from "@/lib/press";
import {PressCanvas} from "./card/PressCanvas";

const featured=[0,4,1,3,2,6,5,7].map(i=>editionIds[i]!);
export const starters=[...new Set([...featured,...folios,...photos,...ids])].map(id=>({id,category:occasion(id)}));
export function catalogue(extra:typeof starters){
  const seen=new Set(starters.map(t=>t.category+"-"+design(t.id)));
  return [...starters,...extra.filter(t=>{
    const key=t.category+"-"+design(t.id);
    if(seen.has(key))return false;
    seen.add(key);return true;
  })];
}
const titles=["Save our date","We said yes","After dark","Make a wish","With love","On repeat","By the sea","New keys","Party time","In orbit","The getaway","Together","Save our date","Make a wish","We said yes","New keys","After hours","Into the hills"];
export function Specimen({id,category,ink="default",personal=""}:{id:string;category:string;ink?:string;personal?:string}){
  const party=birthdays[id],tile=folios.indexOf(id);
  // Pre-rendered by the same canvas renderer, so even a slow phone sees the gallery immediately.
  if(tile>=4&&!personal.trim()&&ink==="default")return <img src={"/samples/"+id+".webp"} className="press-art" width="600" height="750" alt={category.replaceAll("-"," ")+" • "+headlines[tile]} />;
  return <PressCanvas small id={id} ink={colors(id,ink)} lines={[category.replaceAll("-"," "),personal.trim()||headlines[tile]||party?.[1]||titles[design(id)]||"You’re invited",phrases[tile]??party?.[2]??"Come celebrate with us","14 Aug 2027 · 6 PM",editions[tile-4]?.[4]??["The Pavilion","The Grand Hall","The Party Room","Garden Lane"][tile]??(party?"The Party Room":"The Pavilion")]}/>;
}
const categories=[
  ["","All",LayoutGrid],["wedding","Wedding",HeartHandshake],["birthday","Birthday",Cake],
  ["engagement","Engagement",Gem],["housewarming","Housewarming",House],
  ["baby-shower","Baby shower",Baby],["anniversary","Anniversary",Flower2],["reception","Reception",PartyPopper],
  ["festival","Festival",Lamp],["naming-ceremony","Naming ceremony",Heart],["graduation","Graduation",GraduationCap]
] as const;
const favoriteKey="invitestudio-fav-templates";
export function Library({home=false,initial="",favorites=false}:{home?:boolean;initial?:string;favorites?:boolean}){
  const [list,setList]=useState(starters);
  const [filter,setFilter]=useState(initial);
  const [medium,choose]=useState("All styles");
  const [saved,save]=useState<string[]>([]);
  const [onlySaved,toggle]=useState(favorites);
  const [query,setQuery]=useState("");
  const [trying,personalise]=useState(false);
  const [headline,change]=useState("");
  const personal=trying?headline:"";
  const [notice,warn]=useState("");
  const [compare,pick]=useState<string[]>([]);
  const [preview,view]=useState<string[]>([]);
  const [more,expand]=useState(false);
  useEffect(()=>{
    try{
      const name=readHeading();if(name){change(name);personalise(true)}
      const items=JSON.parse(localStorage.getItem(favoriteKey)||"[]");
      if(Array.isArray(items))save(items.filter(x=>typeof x==="string"));
    }catch{}
    if(!home)void api.showcaseTemplates().then(({templates})=>setList(catalogue(templates))).catch(()=>{});
  },[home]);
  function favorite(id:string){
    const next=saved.includes(id)?saved.filter(s=>s!==id):[...saved,id];
    save(next);try{localStorage.setItem(favoriteKey,JSON.stringify(next))}catch{warn("Your saved designs will last until you leave this page.")}
  }
  function clear(){setQuery("");setFilter("");choose("All styles");toggle(false);expand(false)}
  const shown=list.filter(({category,id})=>{
    const style=folios.includes(id)?"Story cards":photos.includes(id)?"Photography":"Illustration";
    const words=[category,style,style==="Story cards"?"video 3d":"",styles[design(id)],...(birthdays[id]??[]),...(editions[editionIds.indexOf(id)]??[])].join(" ").replaceAll("-"," ").toLowerCase();
    return (!filter||filter===category)&&(!onlySaved||saved.includes(id))&&(medium==="All styles"||style===medium)&&query.trim().toLowerCase().replaceAll("-"," ").split(/\s+/).every(q=>words.includes(q));
  });
  const limit=home&&!filter&&!query&&!onlySaved&&!more?5:shown.length;
  return <section className="inv-library inv-fit" id="templates">
    {!!preview.length&&<ProofTable cards={preview} initial={personal} close={()=>view([])}/>}
    <div className="inv-title">
      {home?<h2>Explore templates</h2>:<h1>Invitation templates</h1>}
      {home?<Link href="/showcase">View all templates <ArrowRight size={18}/></Link>:
      <label className="inv-search"><Search size={18}/><input type="search" placeholder="Search occasion or design" aria-label="Search templates" value={query} onChange={e=>setQuery(e.target.value)}/></label>}
    </div>
    <div className="inv-filter">
      <div className="inv-cats">
        {categories.map(([cat,label,Icon])=><button key={cat} aria-pressed={filter===cat&&!onlySaved} onClick={()=>{setFilter(cat);toggle(false);expand(false)}}><Icon size={17}/>{label}</button>)}
      </div>
      <button aria-pressed={onlySaved} onClick={()=>{setFilter("");setQuery("");choose("All styles");toggle(!onlySaved)}}><Heart size={17} fill={onlySaved?"currentColor":"none"}/>Saved{saved.length>0?" ("+saved.length+")":""}</button>
    </div>
    {!home&&<div className="inv-extras">
      <button aria-expanded={trying} onClick={()=>personalise(!trying)}><PenLine size={16}/>{trying?"Hide personalisation":"Try your wording"}</button>
      <label><SlidersHorizontal size={16}/><select aria-label="Style" value={medium} onChange={e=>choose(e.target.value)}>{["All styles","Story cards","Photography","Illustration"].map(m=><option key={m}>{m}</option>)}</select></label>
      <span role="status">{shown.length} {shown.length===1?"design":"designs"}</span>
      {(query||filter||onlySaved||medium!=="All styles")&&<button onClick={clear}>Clear filters <X size={15}/></button>}
    </div>}
    {trying&&<div className="inv-try"><label>Preview your headline on every design<input maxLength={70} value={headline} onChange={e=>change(e.target.value)} placeholder="Your names or event title"/></label>
    <p>Choose a design to keep your headline. Sample dates and venues stay here.</p></div>}
    {notice&&<p role="status">{notice}</p>}
    <div className="inv-grid">{shown.slice(0,limit).map(t=>{
      const name=styles[design(t.id)],liked=saved.includes(t.id);
      return <article key={t.id}>
        <Link href={"/studio?template="+encodeURIComponent(t.id)+(personal.trim()?"&personal=1":"")} onClick={e=>{
          if(personal.trim())try{sessionStorage.setItem("inv-preview:"+t.id,personal.trim())}catch{e.preventDefault();warn("Allow tab storage or hide personalisation to open the blank design.")}
        }}>
          <Specimen {...t} personal={personal}/><strong>{name}</strong><span>{t.category.replaceAll("-"," ")}{folios.includes(t.id)?" · 3D story":""}</span>
        </Link>
        <button aria-label={(liked?"Unsave ":"Save ")+name} aria-pressed={liked} onClick={()=>favorite(t.id)}><Heart size={18} fill={liked?"currentColor":"none"}/></button>
        <div className="proof-actions" data-active={compare.includes(t.id)}>
          <button aria-label={"Preview "+name} onClick={()=>view([t.id])}><Eye size={15}/> Preview</button>
          <button aria-label={"Compare "+name} disabled={compare.length>=3&&!compare.includes(t.id)} aria-pressed={compare.includes(t.id)} onClick={()=>pick(compare.includes(t.id)?compare.filter(item=>item!==t.id):[...compare,t.id])}><Columns2 size={15}/> {compare.includes(t.id)?"Selected":"Compare"}</button>
        </div>
      </article>
    })}</div>
    {!!compare.length&&<div className="proof-bar">
      <span>{compare.length} of 3 selected</span>
      <button className="inv-primary" disabled={compare.length<2} onClick={()=>view(compare)}>Compare designs</button>
      <button onClick={()=>pick([])} aria-label="Clear selection"><X size={19}/></button>
    </div>}
    {!shown.length&&<div className="inv-empty"><p>{onlySaved&&!saved.length?"Tap the heart on a design to save it in this browser.":"No designs match these filters."}</p><button onClick={clear}>Browse all designs</button></div>}
    {limit<shown.length&&<button className="inv-load" onClick={()=>expand(true)}>Show more designs <ArrowRight size={17}/></button>}
  </section>
}
