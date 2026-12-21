"use client";
import {useState,useEffect} from "react";
import Link from "next/link";
import {folios,headlines,phrases} from "@/lib/folio";
import {photos} from "@/lib/photography";
import {birthdays} from "@/lib/wording";
import {api} from "@/lib/api";
import {colors,design,ids,styles} from "@/lib/press";
import {PressCanvas} from "./card/PressCanvas";

export const starters=[...folios,...photos,...ids.filter(id=>!photos.includes(id)&&!folios.includes(id))].map(id=>({id,category:id.split("-")[0]!}));
export function catalogue(extra:typeof starters){
  const seen=new Set(starters.map(t=>t.category+"-"+design(t.id)));
  return [...starters,...extra.filter(t=>{
    const key=t.category+"-"+design(t.id);
    if(seen.has(key))return false;
    seen.add(key);return true;
  })];
}
const titles=["Save our date","We said yes","After dark","Make a wish","With love","On repeat","By the sea","New keys","Party time","In orbit","The getaway","Together","Save our date","Make a wish","We said yes","New keys","After hours","Into the hills"];
export function Specimen({id,category,ink="default"}:{id:string;category:string;ink?:string}){
  const party=birthdays[id];const tile=folios.indexOf(id);
  return <PressCanvas small id={id} ink={colors(id,ink)} lines={[category.replaceAll("-"," "),headlines[tile]??party?.[1]??titles[design(id)]??"You’re invited",phrases[tile]??party?.[2]??"Come celebrate with us","14 Aug 2027 - 18:00",["The Pavilion","The Grand Hall","The Party Room","Garden Lane"][tile]??(party?"The Party Room":"The Pavilion")]}/>;
}
export function Library({home=false}:{home?:boolean}){
  const [list,setList]=useState(starters);
  const [filter,setFilter]=useState("");
  const [medium,choose]=useState("All styles");
  const [saved,save]=useState<string[]>([]);
  const [query,setQuery]=useState("");
  useEffect(()=>{try{
    const items=JSON.parse(localStorage.getItem("invitestudio-fav-templates")||"[]");
    if(Array.isArray(items))save(items.filter(x=>typeof x==="string"));
  }catch{}},[]);
  function favorite(id:string){
    const next=saved.includes(id)?saved.filter(s=>s!==id):[...saved,id];
    save(next);try{localStorage.setItem("invitestudio-fav-templates",JSON.stringify(next))}catch{}
  }
  useEffect(()=>{if(!home)void api.showcaseTemplates().then(({templates})=>{
    if(templates.length)setList(catalogue(templates));
  }).catch(()=>{})},[home]);
  const shown=list.filter(t=>(medium==="All styles"||(medium==="Story cards"?folios.includes(t.id):medium==="Saved"?saved.includes(t.id):(medium==="Photography")===photos.includes(t.id)))&&(!filter||filter===t.category)&&(t.category+" "+(folios.includes(t.id)?"story 3d video ":"")+(photos.includes(t.id)?"photo ":"")+styles[design(t.id)]+" "+(birthdays[t.id]?.join(" ")??"")).replaceAll("-"," ").toLowerCase().includes(query.trim().toLowerCase()));
  return <section className="press-wrap" id="templates">
    <div className="press-tools">{home?<h2>Choose a design</h2>:<h1>Invitation templates</h1>}
    {home?<Link href="/showcase">All templates →</Link>:<input type="search" placeholder="Search by occasion or style" aria-label="Search templates" value={query} onChange={e=>setQuery(e.target.value)}/>}</div>
    <div className="press-filters">{["",...new Set(list.map(t=>t.category))].map(cat=><button key={cat} style={{textTransform:"capitalize"}} aria-pressed={filter===cat} onClick={()=>setFilter(cat)}>{cat.replaceAll("-"," ")||"All"}</button>)}</div>
    {medium==="Story cards"&&<Link href="/story" className="underline font-bold">Watch the four 3D stories</Link>}
    <div className="collection-tabs">{["All styles","Story cards","Photography","Illustration","Saved"].map(m=><button key={m} aria-pressed={medium===m} onClick={()=>choose(m)}>{m}{m==="Saved"?" ("+saved.length+")":""}</button>)}</div>
    {!home&&<div className="matches"><span role="status">{shown.length} {shown.length===1?"design":"designs"}</span>{(query||filter||medium!=="All styles")&&<button onClick={()=>{setQuery("");setFilter("");choose("All styles")}}>Clear filters</button>}</div>}
    <div className="press-grid">{shown.slice(0,home&&!filter?6:undefined).map(t=><article className="collection-tile" key={t.id}><Link href={"/studio?template="+encodeURIComponent(t.id)}>
      <Specimen {...t}/><strong>{styles[design(t.id)]}</strong><span>{folios.includes(t.id)?"3D story - ":""}{t.category.replaceAll("-"," ")}</span>
    </Link><button aria-label={(saved.includes(t.id)?"Unsave ":"Save ")+styles[design(t.id)]} aria-pressed={saved.includes(t.id)} onClick={()=>favorite(t.id)}>
        <svg width="19" height="21" viewBox="0 0 20 22" aria-hidden="true"><path d="M3 2H17V20L10 15L3 20Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" fill={saved.includes(t.id)?"currentColor":"none"}/></svg>
      </button></article>)}</div>
    {!shown.length&&<button onClick={()=>{setQuery("");setFilter("");choose("All styles")}}>{medium==="Saved"&&!saved.length?"Bookmark a design to save it here - browse designs":"No matches - show all designs"}</button>}
  </section>
}
