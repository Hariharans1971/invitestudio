import {editions,editionIds,paintEdition} from "./heritage";
export const folios=["wedding-07","engagement-05","birthday-03","housewarming-04",...editionIds];
export const captions=["Lake palace","Jasmine at dusk","Cherry satin","Garden veranda",...editions.map(e=>e[1])];
export const headlines=["Save the date","We’re engaged","Make a wish","Our new home",...editions.map(e=>e[2])];
export const phrases=["Join us by the lake","An evening of dinner and dancing","Stay for a slice of cake","Join us for lunch",...editions.map(e=>e[3])];
export const papers=["#fff0d5","#003636","#ffd1d4","#e6f5dd",...["#fff4dd","#033c32","#ffe1d8","#ffecaa","#e2f6ff","#fffbed","#121e3c","#fff8ec","#790b0b","#ffdfda","#3d0c42","#fff7ed"]];
export const covers=["#711c39","#004948","#932040","#184b38",...["#812340","#084e46","#8f3550","#7b3510","#447691","#3e5f54","#161633","#214980","#790b0b","#812340","#3d0c42","#292324"]];
export function folioInk(t:number,k:number,id:string){
  const colors=t===1||t===5||t===10||t===12||t===14?["#ffebbe","#ffe6ee","#c5f9f6","#f4ddff","#d9ffd6","#fff4f9","#f9faff","#ffdac0"]:["#532036","#7a1238","#073d3d","#492158","#173d25","#590d37","#213644","#682410"];
  return {name:["Original","Berry","Lagoon","Orchid","Pine","Mulberry","Slate","Copper"][k]!,id,bg:papers[t]!,accent:t===1?"#deb976":"#995423",fg:colors[k]!};
}
let atlas:HTMLImageElement|undefined;
let pending:Promise<HTMLImageElement>|undefined;
export function loadFolio(){
  if(!pending){
    const img=new Image();img.src="/folio.webp";
    pending=img.decode().then(()=>atlas=img).catch(e=>{pending=undefined;throw e});
  }
  return pending;
}
export function paintPaper(ctx:CanvasRenderingContext2D,t:number,photo?:HTMLImageElement,crop={zoom:1,x:50,y:50}){
  const source=t>=4?paintEdition(ctx,t-4):atlas;
  if(!source)return;
  if(t<4&&atlas){
  const w=atlas.naturalWidth/2,h=atlas.naturalHeight/2;
  ctx.drawImage(atlas,w*(t%2)+3,Math.floor(t/2)*h+3,w-6,h-6,0,0,400,500);
  }
  if(!photo||photo===source)return;
  const side=Math.min(photo.naturalWidth,photo.naturalHeight)/crop.zoom;
  ctx.save();ctx.beginPath();ctx.arc(200,55,44,0,Math.PI*2);ctx.clip();
  ctx.drawImage(photo,(photo.naturalWidth-side)*crop.x/100,(photo.naturalHeight-side)*crop.y/100,side,side,156,11,88,88);
  ctx.lineWidth=5;ctx.strokeStyle="#eac17a";ctx.stroke();ctx.restore();
}
export function folioRows(t:number){
  if(t>=4){
    const start=[91,103,132,100,103,85,116,103,89,129,121,118][t-4]!;
    return [0,52,100,129,154].map((offset,i)=>[start+offset,[14,51,16,17,15][i]!,[20,70,24,24,22][i]!]);
  }
  const y=[112,163,215,247,277],shift=t===1?10:t===3?9:0;
  return y.map((v,i)=>[v+shift,[15,40,17,18,16][i]!,[21,70,28,26,27][i]!]);
}