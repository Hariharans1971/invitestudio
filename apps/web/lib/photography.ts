import {editionIds,loadEdition} from "./heritage";
import {folios,loadFolio} from "./folio";
// All art is first-party. Only anonymous, built-in imagery is shared between canvases.
export const stockPath="/stationery.webp";
export const photos=["wedding-05","birthday-04","engagement-04","housewarming-03","birthday-05","wedding-06"];
export const photoTitles=["Silk vows","Cherry on top","Golden coast","Open house","Mirrorball","Tea hills"];
export type Crop={x:number;y:number;zoom:number};
export const center:Crop={x:50,y:50,zoom:1};
let sheet:Promise<HTMLImageElement>|undefined;
export async function artwork(id:string,src?:string){
  if(folios.includes(id)){const i=editionIds.indexOf(id);const paper=i<0?await loadFolio():await loadEdition(i);if(!src)return paper}
  if(!src&&!photos.includes(id))return undefined;
  async function decode(){
    const img=new Image();
    img.src=src||stockPath;
    await img.decode();
    return img;
  }
  if(src)return decode();
  return sheet??=decode().catch(error=>{sheet=undefined;throw error});
}

export function photoFace(ctx:CanvasRenderingContext2D,img:HTMLImageElement,tile:number,fg:string,accent:string,crop:Crop){
  const bundled=img.src.endsWith(stockPath);
  const w=img.naturalWidth/(bundled?2:1),h=img.naturalHeight/(bundled?3:1);
  const sx=bundled?(tile%2)*w:0,sy=bundled?Math.floor(tile/2)*h:0;
  const inset=bundled?4:0;
  const box=(x:number,y:number,width:number,height:number)=>{
    const scale=Math.max(width/(w-inset*2),height/(h-inset*2))*crop.zoom;
    const sw=width/scale,sh=height/scale;
    ctx.drawImage(img,sx+inset+(w-inset*2-sw)*crop.x/100,sy+inset+(h-inset*2-sh)*crop.y/100,sw,sh,x,y,width,height);
  };
  ctx.save();
  ctx.strokeStyle=fg;ctx.lineWidth=1.5;
  if(tile===0){
    ctx.strokeRect(13,13,374,474);
    ctx.beginPath();ctx.roundRect(27,27,346,188,[100,100,0,0]);ctx.clip();box(27,27,346,188);
  }else if(tile===1){
    for(let j=0;j<20;j++){ctx.fillStyle=j%2?fg:accent;ctx.fillRect(j*20,0,20,13);ctx.fillRect(j*20,487,20,13)}
    ctx.beginPath();ctx.ellipse(200,120,152,99,0,0,Math.PI*2);ctx.clip();box(48,21,304,198);
  }else if(tile===3){
    ctx.strokeRect(18,16,364,468);
    ctx.beginPath();ctx.roundRect(97,26,206,193,[103,103,0,0]);ctx.clip();box(97,26,206,193);
  }else if(tile===4){
    box(0,0,400,212);
    ctx.setLineDash([4,6]);ctx.strokeStyle=fg;ctx.beginPath();ctx.moveTo(0,222);ctx.lineTo(400,222);ctx.stroke();
    ctx.fillStyle=accent;ctx.fillRect(0,488,400,12);
  }else{
    box(0,0,400,218);
    ctx.fillStyle=accent;ctx.fillRect(0,218,400,5);
    ctx.fillStyle=fg;ctx.fillRect(30,470,340,1);
  }
  ctx.restore();
}