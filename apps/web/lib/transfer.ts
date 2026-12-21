import {folios} from "./folio";
import type {InvitationContent} from "./api";
import {artwork,photos,type Crop} from "./photography";
export type Transfer={content:InvitationContent;image?:string;id?:string;created:number};
export function readTransfer(key:string){
  const data=JSON.parse(sessionStorage.getItem("card:"+key)||"null") as Transfer|null;
  if(!data||data.content?.schemaVersion!==1||Date.now()-data.created>86400000)throw Error("This transfer expired. Return to the studio in the same tab.");
  return data;
}
export function writeTransfer(key:string,data:Transfer){
  sessionStorage.setItem("card:"+key,JSON.stringify(data));
}
export async function prepareImage(id:string,url:string,crop:Crop){
  const img=await artwork(id,url);
  if(!img)throw Error("Missing image");
  const tile=photos.indexOf(id);
  const [a,b]=folios.includes(id)?[1,1]:tile===0?[346,188]:tile===1?[304,198]:tile===3?[206,193]:tile===4?[400,212]:[400,218];
  const w=img.naturalWidth,h=img.naturalHeight;
  const scale=Math.max(a/w,b/h)*crop.zoom;
  const sw=a/scale,sh=b/scale;
  const canvas=document.createElement("canvas");
  canvas.width=Math.max(1,Math.round(Math.min(1600,sw)));
  canvas.height=Math.max(1,Math.round(canvas.width*b/a));
  const ctx=canvas.getContext("2d")!;
  ctx.fillStyle="white";ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(img,(w-sw)*crop.x/100,(h-sh)*crop.y/100,sw,sh,0,0,canvas.width,canvas.height);
  return canvas.toDataURL("image/jpeg",0.91);
}