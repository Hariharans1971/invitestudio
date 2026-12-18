"use client";
import {useEffect,useRef,useState} from "react";
import {draw,type Paint} from "@/lib/press";
export function PressCanvas({id,ink,lines,src,small=false}:{id:string;ink:Paint;lines:string[];src?:string;small?:boolean}){
  const ref=useRef<HTMLCanvasElement>(null);
  const [error,setError]=useState("");
  const key=JSON.stringify(lines);
  useEffect(()=>{
    let live=true;
    const render=(photo?:HTMLImageElement)=>{
      if(!live||!ref.current)return;
      const errors=draw(ref.current,id,ink,JSON.parse(key),small?480:960,photo);
      setError(errors.length?"Shorten the following to fit - "+errors.join(", "):"");
    };
    const img=new Image();
    if(src){img.onload=()=>render(img);img.onerror=()=>{if(live)setError("Photo unavailable")};img.src=src}
    render();
    void document.fonts.ready.then(()=>render(img.naturalWidth?img:undefined));
    return ()=>{live=false};
  },[id,ink.bg,ink.fg,ink.accent,key,src,small]);
  return <><canvas ref={ref} className="press-art" width="400" height="500" role="img" aria-label={lines.filter(Boolean).join(" - ")} style={{background:ink.bg}}/>{error&&<p role="alert">{error}</p>}</>;
}
