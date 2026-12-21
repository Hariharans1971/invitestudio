"use client";
import {artwork,type Crop} from "./photography";
import type {InvitationContent} from "./api";
import {draw,linesOf,colors,type Paint} from "./press";

export async function exportInvitationImage(c:InvitationContent,_palette:Paint,format:"png"|"jpeg"|"print"="png",language:"en"|"ta"="en",index=0,local?:string,crop?:Crop,onError?:(s:string)=>void){
  const report=onError??((message:string)=>window.alert(message));
  const lang=c.languages.length===1?c.languages[0]!:language;
  const lines=linesOf(c,lang,index);
  if(!lines[1]?.trim())return report("Add your headline before downloading");
  const canvas=document.createElement("canvas");
  const hero=c.photos.find(p=>p.role==="hero")??c.photos[0];
  try{
    const photo=await artwork(c.appearance.templateId,local||(hero?.storageKey?"/api/media/"+hero.storageKey:undefined));
    await document.fonts.ready;
    const {templateId,paletteId}=c.appearance;
    const errors=draw(canvas,templateId,colors(templateId,paletteId),lines,1600,photo,crop,c.appearance.typographyId);
    if(errors.length)return report("Shorten these fields before downloading - "+errors.join(", "));
    if(format==="print"){
      canvas.id="press-print";
      document.body.append(canvas);
      try{window.print()}finally{canvas.remove()}
      return;
    }
    const link=document.createElement("a");
    const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,"image/"+format,0.97));
    if(!blob)return report("Unable to encode this image. Try another format.");
    const url=URL.createObjectURL(blob);
    link.href=url;
    link.download="invitation-"+(index+1)+(format==="jpeg"?".jpg":".png");
    document.body.appendChild(link);
    try{link.click()}finally{
      setTimeout(()=>link.remove(),500);
      if(!onError)setTimeout(()=>URL.revokeObjectURL(url),60000);
    }
    return {url,name:link.download,blob};
  }catch{report("Unable to prepare the card - check the photo and try again")}
}
export function printInvitationPdf(c:InvitationContent,lang:"en"|"ta"="en",index=0,local?:string){
  return exportInvitationImage(c,colors(c.appearance.templateId,c.appearance.paletteId),"print",lang,index,local);
}
