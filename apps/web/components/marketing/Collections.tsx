"use client";
import {useRef} from "react";
import {ArrowUpRight,ArrowLeft,ArrowRight} from "lucide-react";
import {motion,useReducedMotion} from "motion/react";
import Link from "next/link";
import {editions,occasion} from "@/lib/heritage";

export function Collections(){
 const row=useRef<HTMLDivElement>(null);
 const reduced=useReducedMotion();
 function shift(dir:number){
   const el=row.current!;
   el.scrollBy({left:dir*(el.children[0]!.getBoundingClientRect().width+20)*2,behavior:reduced?"instant":"smooth"});
 }
 return <section className="house-collection inv-fit">
   <div className="house-title"><h2>Find your occasion</h2><div><Link href="/showcase">View all <ArrowUpRight size={17}/></Link>
    <button aria-label="Previous occasions" onClick={()=>shift(-1)}><ArrowLeft size={17}/></button>
    <button aria-label="More occasions" onClick={()=>shift(1)}><ArrowRight size={17}/></button>
   </div></div>
   <div ref={row} className="house-row">
    {[0,4,1,5,3,6,9,10,7,11].map((ix,i)=>{
      const [id,name]=editions[ix]!,cat=occasion(id);
      return <motion.article key={id} initial={false} whileInView={reduced?{}:{y:[15,0],opacity:[.6,1]}} viewport={{once:true}} transition={{duration:.55,delay:(i%5)*.06}}>
        <Link href={"/showcase?occasion="+cat}><div><img alt={name} width={600} height={750} loading="lazy" src={"/samples/"+id+".webp"}/></div><strong>{cat.replace("-"," ")}<ArrowUpRight size={17}/></strong></Link>
      </motion.article>
    })}
   </div>
 </section>
}
