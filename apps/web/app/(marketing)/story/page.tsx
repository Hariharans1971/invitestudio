"use client";
import {carry,useHeading,inTamil} from "@/lib/heading";
import {occasion,editions} from "@/lib/heritage";
import Link from "next/link";
import {useState,useRef,useEffect,useMemo} from "react";
import {motion,useReducedMotion} from "motion/react";
import {Play,Pause,ArrowRight} from "lucide-react";
import {buildFilm,type StoryStyle} from "@/lib/film";
import {AnimatedHeader} from "@/components/marketing/AnimatedHeader";
import {Story} from "@/components/Story";
import {Specimen} from "@/components/PressLibrary";
import {emptyContent} from "@/components/editor/types";
import {folios,headlines,phrases,captions} from "@/lib/folio";

function sample(i:number,name=""){
  const id=folios[i]!,category=occasion(id);
  const c=emptyContent(category,id);
  c.names=inTamil(name)?{en:"",ta:name}:{en:name||headlines[i]!,ta:""};
  if(inTamil(name))c.languages=["ta"];
  c.familyLines=[{en:phrases[i]!,ta:""}];
  c.ceremonies=[{id:"c1",name:{en:"",ta:""},date:"2027-08-14",startTime:"18:00",endTime:"",endsNextDay:false,venueId:"v1"}];
  c.venues=[{id:"v1",name:{en:["The Pavilion","The Grand Hall","The Party Room","Garden Lane"][i]??editions[i-4]?.[4]??"",ta:""},address:"",mapLink:""}];
  return c;
}
const treatments=[["palace","Palace doors"],["foil","Gold gatefold"],["deck","Floating cards"],["ripple","Paper ripple"]] as const;
function Reel({content,style,active}:{content:ReturnType<typeof sample>;style:StoryStyle;active:boolean}){
  const canvas=useRef<HTMLCanvasElement>(null);
  const skip=useReducedMotion();
  const [playing,set]=useState(true);
  const [error,warn]=useState(false);
  const [film,ready]=useState<Awaited<ReturnType<typeof buildFilm>>>();
  const [visible,observe]=useState(true);
  const position=useRef(0);
  useEffect(()=>{
    let live=true;warn(false);ready(undefined);
    buildFilm(content).then(value=>{if(live)ready(value)}).catch(()=>{if(live)warn(true)});
    return ()=>{live=false};
  },[content]);
  useEffect(()=>{
    const observer=new IntersectionObserver(([entry])=>observe(!!entry?.isIntersecting));
    observer.observe(canvas.current!);
    return ()=>observer.disconnect();
  },[]);
  useEffect(()=>{position.current=skip?1:.04},[style,content,skip]);
  useEffect(()=>{
    if(!film||!active||!visible)return;
    const c=canvas.current!;
    let frame=0,last=0;
    function tick(t:number){
      if(!last||t-last>=42){
        if(last)position.current=(position.current+Math.min(t-last,100)/(1000*film!.duration))%1;
        film!.render(c,position.current,style);
        last=t;
      }
      if(playing&&!skip)frame=requestAnimationFrame(tick);
    }
    tick(performance.now());
    return ()=>cancelAnimationFrame(frame);
  },[film,playing,style,skip,active,visible]);
  return <div className="story-screen">
    <canvas ref={canvas} width={450} height={800} aria-label="Animated invitation sample"/>
    {error&&<span role="alert">Preview unavailable</span>}
    {!skip&&<button aria-label={playing?"Pause sample":"Play sample"} onClick={()=>set(!playing)}>{playing?<Pause size={17}/>:<Play size={17}/>}</button>}
  </div>
}
export default function Stories(){
  const [story,set]=useState<ReturnType<typeof sample>|null>(null);
  const [style,choose]=useState<StoryStyle>("palace");
  const [idx,select]=useState(4);
  const {value}=useHeading();
  useEffect(()=>{
    const template=new URLSearchParams(location.search).get("template");
    if(template&&folios.includes(template))select(folios.indexOf(template));
  },[]);
  const content=useMemo(()=>sample(idx,value),[idx,value]);
  const reduced=useReducedMotion();
  const [featured,feature]=useState(false);
  return <><AnimatedHeader/><main id="main-content" className="motion-gallery">
    <section className="story-stage">
      <div className="reel-copy">
        <h1>Invitations <em>in motion.</em></h1>
        <p>Choose how the invitation opens, then try it on another design. Export a vertical video from the studio.</p>
        <label>Sample design<select value={idx} onChange={e=>select(+e.target.value)}>{captions.map((label,i)=><option key={i} value={i}>{label}</option>)}</select></label>
        <div className="scene-choice">{treatments.map(([key,title])=><button aria-pressed={style===key} key={key} onClick={()=>choose(key)}>{title}</button>)}</div>
        <div className="reel-actions"><Link className="inv-primary" href={"/studio?template="+folios[idx]+"&motion="+style+carry(value)}>Personalise <ArrowRight size={17}/></Link>
          <button onClick={()=>{feature(true);set(content)}}><Play size={15}/> Full preview</button></div>
      </div>
      <Reel content={content} style={style} active={!story}/>
    </section>
    <h2>Choose a story</h2>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
    {folios.map((id,i)=><motion.article key={id} initial={false} whileInView={reduced?{}:{opacity:[.5,1],y:[20,0]}} viewport={{once:true}} transition={{delay:i%4*.07}}>
      <button type="button" className="block w-full cursor-pointer transition-transform motion-safe:hover:-translate-y-1" aria-label={"Preview "+captions[i]} onClick={()=>set(sample(i,value))}>
        <Specimen personal={value} id={id} category={occasion(id)}/>
      </button>
      <h2 className="mt-3 font-bold text-xl">{captions[i]}</h2>
      <div className="flex items-center justify-between gap-2 flex-wrap"><button type="button" className="film-open" onClick={()=>set(sample(i,value))}>Watch story</button>
      <Link className="underline font-bold" href={"/studio?template="+id+carry(value)}>Use design</Link></div>
    </motion.article>)}
    </div>
    {story&&<Story content={story} initialStyle={featured?style:undefined} close={()=>{feature(false);set(null)}}/>}
  </main></>;
}
