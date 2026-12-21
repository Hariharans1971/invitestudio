"use client";
import Link from "next/link";
import {useState} from "react";
import {AnimatedHeader} from "@/components/marketing/AnimatedHeader";
import {Story} from "@/components/Story";
import {Specimen} from "@/components/PressLibrary";
import {emptyContent} from "@/components/editor/types";
import {folios,headlines,phrases,captions} from "@/lib/folio";

function sample(i:number){
  const id=folios[i]!,category=id.split("-")[0]!;
  const c=emptyContent(category,id);
  c.names={en:headlines[i]!,ta:""};
  c.familyLines=[{en:phrases[i]!,ta:""}];
  c.ceremonies=[{id:"c1",name:{en:"",ta:""},date:"2027-08-14",startTime:"18:00",endTime:"",endsNextDay:false,venueId:"v1"}];
  c.venues=[{id:"v1",name:{en:["The Pavilion","The Grand Hall","The Party Room","Garden Lane"][i]!,ta:""},address:"",mapLink:""}];
  return c;
}
export default function Stories(){
  const [story,set]=useState<ReturnType<typeof sample>|null>(null);
  return <><AnimatedHeader/><main id="main-content" className="px-[4vw] py-6">
    <h1 className="text-4xl font-bold">Invitations in motion</h1>
    <p className="my-4 text-lg">Choose a story to scroll through or play. Start with a blank card to add your own photo and details.</p>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
    {folios.map((id,i)=><article key={id}>
      <button type="button" className="block w-full cursor-pointer transition-transform motion-safe:hover:-translate-y-1" aria-label={"Preview "+captions[i]} onClick={()=>set(sample(i))}>
        <Specimen id={id} category={id.split("-")[0]!}/>
      </button>
      <h2 className="mt-3 font-bold text-xl">{captions[i]}</h2>
      <div className="flex items-center gap-4 flex-wrap"><button type="button" className="film-open" onClick={()=>set(sample(i))}>Watch story</button>
      <Link className="underline font-bold" href={"/studio?template="+id}>Use design</Link></div>
    </article>)}
    </div>
    {story&&<Story content={story} close={()=>set(null)}/>}
  </main></>;
}