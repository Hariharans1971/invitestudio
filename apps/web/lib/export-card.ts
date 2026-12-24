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

// Print one page per event and language. Validate all pages before opening print.
export async function printSuite(card:InvitationContent,local?:string,crop?:Crop){
  const {templateId,paletteId,typographyId}=card.appearance;
  const wrap=document.createElement("section");
  wrap.id="press-print";
  const photo=await artwork(templateId,local);
  await document.fonts.ready;
  for(const lang of card.languages){
    for(let i=0;i<Math.max(1,card.ceremonies.length);i++){
      const lines=linesOf(card,lang,i);
      if(!lines[1]?.trim())throw Error("Add a headline before printing.");
      const page=document.createElement("canvas");
      const errors=draw(page,templateId,colors(templateId,paletteId),lines,1440,photo,crop,typographyId);
      if(errors.length)throw Error("Event "+(i+1)+" ("+lang+") — shorten "+errors.join(", "));
      wrap.append(page);
    }
  }
  document.body.append(wrap);
  try{window.print()}finally{wrap.remove()}
}

// One phone image in ceremony order, with translations next to each original.
// Bound the raster size so that creating a set does not exhaust a mobile canvas.
export async function exportSet(card:InvitationContent,local?:string,crop?:Crop){
  const {templateId,paletteId,typographyId}=card.appearance;
  const count=card.ceremonies.length*card.languages.length;
  if(!count||count>12)throw Error("Use Print all for sets with more than 12 cards.");
  const width=Math.min(1080,Math.floor(11520/(count*5))*4);
  const height=width*1.25;
  const poster=document.createElement("canvas");
  poster.width=width;poster.height=count*height;
  const ctx=poster.getContext("2d");
  if(!ctx)throw Error("Use Print all to save this set.");
  const page=document.createElement("canvas");
  const photo=await artwork(templateId,local);
  await document.fonts.ready;
  let row=0;
  for(let i=0;i<card.ceremonies.length;i++){
    for(const lang of card.languages){
      if(!card.names[lang]?.trim())throw Error(lang==="ta"?"Add a Tamil headline for the second version.":"Add an English headline for this version.");
      const errors=draw(page,templateId,colors(templateId,paletteId),linesOf(card,lang,i),width,photo,crop,typographyId);
      if(errors.length)throw Error("Event "+(i+1)+" ("+lang+") — shorten "+errors.join(", "));
      ctx.drawImage(page,0,row++*height);
    }
  }
  const blob=await new Promise<Blob|null>(done=>poster.toBlob(done,"image/png"));
  if(!blob)throw Error("Use Print all to save this set.");
  const url=URL.createObjectURL(blob),name="invitation-set.png";
  const a=document.createElement("a");
  a.href=url;a.download=name;document.body.append(a);
  try{a.click()}finally{a.remove()}
  return {url,name,blob};
}
