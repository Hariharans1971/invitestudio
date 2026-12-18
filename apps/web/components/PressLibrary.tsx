"use client";
import {useState,useEffect} from "react";
import Link from "next/link";
import {api} from "@/lib/api";
import {colors,design,ids,styles} from "@/lib/press";
import {PressCanvas} from "./card/PressCanvas";

export const starters=ids.map(id=>({id,category:id.split("-")[0]!}));
export function catalogue(extra:typeof starters){
  const seen=new Set(starters.map(t=>t.category+"-"+design(t.id)));
  return [...starters,...extra.filter(t=>{
    const key=t.category+"-"+design(t.id);
    if(seen.has(key))return false;
    seen.add(key);return true;
  })];
}
const titles=["Save our date","We said yes","After dark","Make a wish","With love","On repeat","By the sea","New keys","Party time","In orbit","The getaway","Together"];
export function Specimen({id,category,ink="default"}:{id:string;category:string;ink?:string}){
  return <PressCanvas small id={id} ink={colors(id,ink)} lines={[category.replaceAll("-"," "),titles[design(id)]!,"Come celebrate with us","14 Aug 2027 - 18:00","The Pavilion"]}/>;
}
export function Library({home=false}:{home?:boolean}){
  const [list,setList]=useState(starters);
  const [filter,setFilter]=useState("");
  const [query,setQuery]=useState("");
  useEffect(()=>{if(!home)void api.showcaseTemplates().then(({templates})=>{
    if(templates.length)setList(catalogue(templates));
  }).catch(()=>{})},[home]);
  const shown=list.filter(t=>(!filter||filter===t.category)&&(t.category+" "+styles[design(t.id)]).replaceAll("-"," ").toLowerCase().includes(query.trim().toLowerCase()));
  return <section className="press-wrap" id="templates">
    <div className="press-tools">{home?<h2>Choose a design</h2>:<h1>Invitation templates</h1>}
    {home?<Link href="/showcase">All templates →</Link>:<input type="search" placeholder="Search by occasion or style" aria-label="Search templates" value={query} onChange={e=>setQuery(e.target.value)}/>}</div>
    <div className="press-filters">{["",...new Set(list.map(t=>t.category))].map(cat=><button key={cat} style={{textTransform:"capitalize"}} aria-pressed={filter===cat} onClick={()=>setFilter(cat)}>{cat.replaceAll("-"," ")||"All"}</button>)}</div>
    <div className="press-grid">{shown.slice(0,home?6:undefined).map(t=><Link key={t.id} href={"/studio?template="+encodeURIComponent(t.id)}>
      <Specimen {...t}/><strong>{styles[design(t.id)]}</strong><span>{t.category.replaceAll("-"," ")}</span>
    </Link>)}</div>
    {!shown.length&&<button onClick={()=>{setQuery("");setFilter("")}}>No matches - show all designs</button>}
  </section>
}
