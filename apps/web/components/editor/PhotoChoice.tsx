"use client";
import {useRef,useState} from "react";
import {center,type Crop} from "@/lib/photography";
export type LocalPhoto={url:string;crop:Crop;w:number;h:number};
export function PhotoChoice({image,set}:{image?:LocalPhoto;set:(photo?:LocalPhoto)=>void}){
  const [error,fail]=useState("");
  const seq=useRef(0);
  async function pick(file:File){
    const attempt=++seq.current;
    fail("");
    if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>12*1024*1024){
      fail("Select a JPG, PNG or WebP up to 12 MB");return;
    }
    const url=URL.createObjectURL(file);
    try{
      const img=new Image();img.src=url;
      await img.decode();
      if(attempt!==seq.current){URL.revokeObjectURL(url);return}
      set({url,w:img.naturalWidth,h:img.naturalHeight,crop:center});
    }catch{URL.revokeObjectURL(url);fail("This image could not be opened")}
  }
  return <div className="local-photo">
    <h3>Your photo</h3>
    <p>For free downloads, the photo stays in this tab. Your crop travels to the next step and uploads when you save, check or publish.</p>
    <label>Choose a picture<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{const f=e.target.files?.[0];if(f)void pick(f);e.target.value=""}}/></label>
    {error&&<p role="alert">{error}</p>}
    {image&&<>
      <p>{image.w} × {image.h} pixels{Math.min(image.w,image.h)/image.crop.zoom<800?" - choose a larger photo for a sharper print":""}</p>
      {(["zoom","x","y"] as const).map((k,i)=><label key={k}>{["Zoom","Horizontal position","Vertical position"][i]}
        <input type="range" min={i?0:1} max={i?100:3} step={i?1:0.05} value={image.crop[k]} onChange={ev=>set({...image,crop:{...image.crop,[k]:Number(ev.target.value)}})}/>
      </label>)}
      <div className="press-filters"><button onClick={()=>set({...image,crop:center})}>Reset crop</button>
      <button onClick={()=>{seq.current++;set()}}>Remove photo</button></div>
    </>}
  </div>
}