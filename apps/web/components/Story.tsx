"use client";
import {useEffect,useRef,useState} from "react";
import type {InvitationContent} from "@/lib/api";
import type {Crop} from "@/lib/photography";
import {shareLink} from "@/lib/invite-link";
import {buildFilm,type StoryStyle} from "@/lib/film";

type Options={initialStyle?:StoryStyle;content:InvitationContent;local?:string;crop?:Crop;lang?:"en"|"ta";guest?:boolean;auto?:boolean;shareUrl?:string};
export function StoryButton(props:Options){
  const [show,set]=useState(false);
  return <><button className="film-open" type="button" onClick={()=>set(true)}>{props.guest?"Watch story":"3D story & video"}</button>
    {show&&<Story {...props} close={()=>set(false)}/>}</>;
}
export function Story({initialStyle,content,local,crop,lang,guest,auto,shareUrl,close}:Options&{close:()=>void}){
  const box=useRef<HTMLDialogElement>(null),scroll=useRef<HTMLDivElement>(null),canvas=useRef<HTMLCanvasElement>(null);
  const frame=useRef(0),position=useRef(0),rec=useRef<MediaRecorder|null>(null);
  const [film,ready]=useState<Awaited<ReturnType<typeof buildFilm>>>();
  const [playing,play]=useState(false),[busy,record]=useState(false),[progress,set]=useState(0);
  const [style,changeStyle]=useState<StoryStyle>(initialStyle??(["wedding","engagement","housewarming","reception","festival"].includes(content.category)?"palace":"foil"));
  const [speed,setSpeed]=useState(1);
  const [video,setVideo]=useState<File>();
  const [message,notify]=useState("");
  const started=useRef(false);
  const [url,save]=useState(""),[format,choose]=useState(""),[error,warn]=useState("");
  function halt(){cancelAnimationFrame(frame.current);play(false)}
  function seek(v:number,move=true){
    position.current=v;set(v);film?.render(canvas.current!,v,style);
    const el=scroll.current!;
    if(move)el.scrollTop=v*(el.scrollHeight-el.clientHeight);
  }
  useEffect(()=>{
    const d=box.current!;d.showModal();const old=document.body.style.overflow;document.body.style.overflow="hidden";
    let done=false;
    if(typeof MediaRecorder!=="undefined"&&typeof canvas.current?.captureStream==="function")
      choose(["video/mp4;codecs=avc1.42E01F","video/mp4","video/webm;codecs=vp8","video/webm"].find(x=>MediaRecorder.isTypeSupported(x))||"");
    buildFilm(content,content.languages.length===1?content.languages[0]:lang,local,crop).then(f=>{
      if(done)return;
      ready(f);const v=matchMedia("(prefers-reduced-motion: reduce)").matches?1:0;
      f.render(canvas.current!,v,style);
      if(!f.palace&&style==="palace")changeStyle("foil");position.current=v;set(v);
      const el=scroll.current!;el.scrollTop=v*(el.scrollHeight-el.clientHeight);
    }).catch(()=>{if(!done)warn("Couldn’t load a picture. Close the story and check your photos.")});
    return ()=>{done=true;cancelAnimationFrame(frame.current);d.close();document.body.style.overflow=old;
      const r=rec.current;if(r){r.onstop=null;r.onerror=null;if(r.state!=="inactive")r.stop();r.stream.getTracks().forEach(t=>t.stop())}};
  },[content,lang,local,crop]);
  useEffect(()=>()=>{if(url)URL.revokeObjectURL(url)},[url]);
  function run(exporting=false){
    if(!film)return;
    halt();warn("");
    if(exporting||position.current>=.999)seek(0);
    if(exporting){
      let stream:MediaStream|undefined;
      try{
        stream=canvas.current!.captureStream(30);
        const r=new MediaRecorder(stream,{mimeType:format,videoBitsPerSecond:4800000});rec.current=r;
        const chunks:Blob[]=[];let failed=false;
        r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
        r.onerror=()=>{failed=true;halt();record(false);warn("Recording failed. Try another browser.")};
        r.onstop=()=>{
          r.stream.getTracks().forEach(t=>t.stop());rec.current=null;record(false);
          if(failed||!chunks.length){warn("Recording failed. Try another browser.");return}
          const file=new File(chunks,"Invitation."+(format.includes("mp4")?"mp4":"webm"),{type:format.split(";")[0]});
          save(URL.createObjectURL(file));
          if(navigator.canShare?.({files:[file]}))setVideo(file);
        };
        r.start();record(true);
      }catch{stream?.getTracks().forEach(t=>t.stop());warn("Video export is unavailable in this browser.");return}
    }
    play(true);
    const start=performance.now(),from=position.current;
    function tick(now:number){
      const v=Math.min(1,from+Math.max(0,now-start)*speed/(film!.duration*1000));seek(v);
      if(v<1)frame.current=requestAnimationFrame(tick);
      else{play(false);if(exporting&&rec.current?.state==="recording")rec.current.stop()}
    }
    frame.current=requestAnimationFrame(tick);
  }
  const runRef=useRef(run);
  useEffect(()=>{runRef.current=run});
  useEffect(()=>{
    if(!film||!auto||started.current||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    started.current=true;runRef.current();
  },[film,auto]);
  async function sendFile(){
    if(!video)return;
    try{await navigator.share({files:[video],title:content.names.en||"Invitation"})}
    catch(e){if((e as Error).name!=="AbortError")notify("Download the video to share it from your device")}
  }
  const ext=format.includes("mp4")?"mp4":"webm";
  return <dialog ref={box} aria-label="Invitation story" className="film" onCancel={e=>{e.preventDefault();close()}}>
    <div ref={scroll} className="film-scroll" tabIndex={0} aria-label="Scroll through the invitation" onScroll={e=>{
      if(!film)return;
      if(busy){const el=e.currentTarget;el.scrollTop=position.current*(el.scrollHeight-el.clientHeight);return}
      const el=e.currentTarget,v=el.scrollTop/(el.scrollHeight-el.clientHeight);
      if(Math.abs(v-position.current)>.002){halt();seek(v,false)}
    }}>
      <div className="film-screen"><canvas ref={canvas} width={720} height={1280} aria-label={content.names.en||"Invitation"}/></div>
      <div style={{height:(film?.duration??12)*23+"dvh"}}/>
    </div>
    <header>{!guest&&film?<div className="film-options">
      <select aria-label="Story animation" value={style} disabled={busy} onChange={e=>{
        const next=e.target.value as StoryStyle;
        halt();save("");setVideo(undefined);changeStyle(next);
        seek(0);film.render(canvas.current!,0,next);
      }}>
        {film.palace&&<option value="palace">Palace doors</option>}
        <option value="foil">Gold gatefold</option><option value="deck">Floating cards</option><option value="ripple">Paper ripple</option>
      </select>
      <select aria-label="Playback and export speed" value={speed} disabled={busy} onChange={e=>{halt();setSpeed(+e.target.value);save("");setVideo(undefined)}}>
        {[.75,1,1.25,1.5].map(x=><option value={x} key={x}>{x}×</option>)}
      </select>
    </div>:<span>{busy?"Keep this tab open":playing?"Playing":progress>=.999?"End of story":"Scroll to turn the pages"}</span>}
    <button type="button" onClick={close}>{guest?"View card & RSVP":busy?"Cancel":"Close"}</button></header>
    <footer>
      {film&&<><input type="range" aria-label="Story position" min="0" max="1000" value={Math.round(progress*1000)} disabled={busy} onChange={e=>{halt();seek(+e.target.value/1000)}}/>
      <button type="button" disabled={busy} onClick={()=>playing?halt():run()}>{busy?Math.round(progress*100)+"%":playing?"Pause":progress>=.999?"Replay":"Play"}</button>
      {!guest&&(film.errors.length?<span>Shorten {film.errors.join(", ")}</span>:!film.named?<span>Add a headline to export</span>:!format?<span>Try Chrome for video export</span>:url?<a download={"Invitation."+ext} href={url}>Download {ext.toUpperCase()}</a>:<button type="button" disabled={busy} onClick={()=>run(true)}>{busy?"Making video":"Make video"} - {Math.ceil(film.duration/speed)}s</button>)}</>}
      {guest&&shareUrl&&<button onClick={()=>void shareLink(shareUrl,content.names.en||"Invitation").then(notify)}>Share video link</button>}
      {video&&<button onClick={sendFile}>Share video</button>}
      <span role="status">{error||message||(busy?"Keep this tab open":"")||(!film?"Loading story…":"")}</span>
    </footer>
  </dialog>;
}