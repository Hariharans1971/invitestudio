"use client";
import {useEffect,useRef,useState} from "react";
import {draw,type Paint} from "@/lib/press";
import {artwork,center,type Crop} from "@/lib/photography";
export function PressCanvas({id,ink,lines,src,small=false,crop=center,typography="default"}:{id:string;ink:Paint;lines:string[];src?:string;small?:boolean;crop?:Crop;typography?:string}){
  const ref=useRef<HTMLCanvasElement>(null);
  const [error,setError]=useState("");
  const key=JSON.stringify(lines);
  useEffect(()=>{
    let live=true;
    const render=(photo?:HTMLImageElement)=>{
      if(!live||!ref.current)return;
      const errors=draw(ref.current,id,ink,JSON.parse(key),small?600:960,photo,crop,typography);
      setError(errors.length?"Shorten to fit - "+errors.join(", "):"");
    };
    void Promise.all([artwork(id,src),document.fonts.ready]).then(([photo])=>render(photo)).catch(()=>{
      if(live){render();setError("Photo unavailable - try another image")}
    });
    return ()=>{live=false};
  },[id,ink.bg,ink.fg,ink.accent,key,src,small,crop,typography]);
  return <><canvas ref={ref} className="press-art" width="400" height="500" role="img" aria-label={lines.filter(Boolean).join(" - ")} style={{background:ink.bg}}/>{error&&<p role="alert">{error}</p>}</>;
}