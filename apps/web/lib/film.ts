import type {InvitationContent} from "./api";
import {draw,colors,linesOf} from "./press";
import {artwork,center,type Crop} from "./photography";
import {palaceFilm} from "./palace-film";
import {folios,covers} from "./folio";

const clamp=(v:number)=>Math.max(0,Math.min(1,v));
function ease(v:number){const x=clamp(v);return x*x*(3-2*x)}
function paper(width=400){
  const c=document.createElement("canvas");c.width=width*2;c.height=1000;
  c.getContext("2d")!.scale(2,2);return c;
}
function binding(color:string,side:number){
  const c=paper(200),g=c.getContext("2d")!;
  if(side<0){g.translate(200,0);g.scale(-1,1)}
  g.fillStyle=color;g.fillRect(0,0,200,500);
  const shade=g.createLinearGradient(0,0,200,0);
  shade.addColorStop(0,"#0007");shade.addColorStop(.45,"#ffffff10");shade.addColorStop(.96,"#0001");shade.addColorStop(1,"#0006");
  g.fillStyle=shade;g.fillRect(0,0,200,500);
  g.strokeStyle="#efc27a";g.strokeRect(11,11,178,478);g.strokeRect(15,15,170,470);
  for(const y of [37,463]){
    g.save();g.translate(100,y);g.scale(1,y===37?1:-1);
    for(let j=-3;j<=3;j++){g.save();g.rotate(j*.32);g.beginPath();g.ellipse(0,41,8,39,0,0,7);g.stroke();g.restore()}
    g.restore();
  }
  for(const r of [32,38,56,85,89]){
    g.beginPath();g.arc(200,250,r,0,7);g.stroke();
    if(r===32){g.fillStyle="#d4a055";g.fill()}
  }
  g.fillStyle="#fff2c8";g.beginPath();g.arc(200,250,12,0,7);g.fill();
  return c;
}
// Rigid panels projected from their hinges. Subdivide along x to map the texture in perspective.
function project(g:CanvasRenderingContext2D,c:HTMLCanvasElement,hinge:number,anchor:number,angle:number,scale:number){
  const w=c.width/2;
  const point=(u:number)=>{
    const offset=(u-anchor)*w*scale;
    const k=820/(820-offset*Math.sin(angle));
    return [(hinge+offset*Math.cos(angle))*k,250*scale*k] as const;
  };
  if(Math.abs(angle)<.001){g.drawImage(c,hinge-anchor*w*scale,-250*scale,w*scale,500*scale);return}
  const steps=w/2;
  for(let i=0;i<steps;i++){
    const [x,y]=point(i/steps),[end]=point((i+1)/steps);
    if(end<=x)break;
    g.drawImage(c,i*4,0,4,1000,x,-y,end-x+.6,2*y);
  }
}
// Twelve independent paper strips rotate about their long axes, in a travelling wave.
function shutters(g:CanvasRenderingContext2D,front:HTMLCanvasElement,prior:HTMLCanvasElement|undefined,phase:number,size:number){
  g.save();g.scale(size,size);
  const count=12,width=400/count;
  for(let i=0;i<count;i++){
    const angle=Math.PI*ease((phase-.035*i)/.615);
    const cosine=Math.cos(angle),w=width*Math.abs(cosine);
    const x=-200+width*(i+.5)-w/2;
    const face=cosine>0?prior:front;
    if(!face){
      const foil=g.createLinearGradient(x,0,x+w,0);
      foil.addColorStop(0,"#501528");foil.addColorStop(.09,"#f8c77e");foil.addColorStop(.12,"#a44b56");foil.addColorStop(1,"#751a3e");
      g.fillStyle=foil;g.fillRect(x,-250,w+.6,500);
    }else if(w>.05)g.drawImage(face,face.width*i/count,0,face.width/count,face.height,x,-250,w+.55,500);
    g.fillStyle="rgba(25,7,19,"+Math.sin(angle)*.65+")";g.fillRect(x,-250,w,500);
    if(w<width-1){g.fillStyle="#f5c783";g.fillRect(x,-250,.85,500)}
  }
  g.restore();
}
export type StoryStyle="palace"|"foil"|"deck"|"ripple";
export async function buildFilm(content:InvitationContent,lang:"en"|"ta"="en",local?:string,crop:Crop=center){
  const {templateId:id,paletteId}=content.appearance;
  const t=folios.indexOf(id),color=covers[t]??"#452139";
  const hero=content.photos.find(p=>p.role==="hero")??content.photos[0];
  const src=local||(hero?.storageKey?"/api/media/"+hero.storageKey:undefined);
  const [img,palace]=await Promise.all([artwork(id,src),palaceFilm().catch(()=>null),document.fonts.ready]);
  const ink=colors(id,paletteId),errors:string[]=[];
  const events=Array.from({length:Math.max(1,content.ceremonies.length)},(_,i)=>{
    const c=paper(),lines=linesOf(content,lang,i);
    errors.push(...draw(c,id,ink,lines,800,img,crop,content.appearance.typographyId));return c;
  });
  const lines=linesOf(content,lang);
  const title=paper();
  draw(title,id,ink,lines.slice(0,3),800,img,crop,content.appearance.typographyId);
  const images=src?[img]:[];
  for(const photo of content.photos.filter(p=>p!==hero&&p.storageKey).slice(0,2)){
    images.push(await artwork(id,"/api/media/"+photo.storageKey));
  }
  const prints=images.map((image,i)=>{
    const c=paper(),g=c.getContext("2d")!;
    g.fillStyle="#fff6df";g.fillRect(0,0,400,500);
    if(image){
      const w=image.naturalWidth,h=image.naturalHeight;
      const pos=i?center:crop;
      const s=Math.min(w,h)/pos.zoom;
      g.drawImage(image,(w-s)*pos.x/100,(h-s)*pos.y/100,s,s,16,16,368,368);
    }
    g.strokeStyle="#b28947";g.strokeRect(9,9,382,482);
    g.fillStyle=color;g.textAlign="center";g.font="bold 26px Georgia,serif";
    const note=content.familyLines[i+1];
    const caption=note?.[lang]||note?.en||note?.ta;
    g.fillText(caption&&g.measureText(caption).width<470?caption:lines[3]||"Come celebrate",200,448,350);
    return c;
  });
  const pages=[title,...prints,...events],doors=[binding(color,1),binding(color,-1)];
  const duration=5+prints.length*3.5+events.length*5;
  function render(c:HTMLCanvasElement,progress:number,style:StoryStyle="foil"){
    const g=c.getContext("2d")!,time=progress*duration;
    g.setTransform(c.width/400,0,0,c.width/400,c.width/2,c.height/2);
    const bg=g.createRadialGradient(0,-105,10,0,0,436);
    bg.addColorStop(0,color);bg.addColorStop(1,"#100d15");g.fillStyle=bg;g.fillRect(-201,-360,402,720);
    for(let j=0;j<66;j++){
      const x=Math.sin(j*78)*197+Math.sin(time*.56+j)*12,y=((j*131+900-time*(6+j%9))%760+760)%760-380;
      g.fillStyle="rgba(255,217,146,"+(.38+.3*Math.sin(time*2+j))+")";
      g.beginPath();g.arc(x,y,1+j%4*.41,0,7);g.fill();
    }
    const open=ease((time-.25)/2.1);
    const courtyard=style==="palace"?palace:null;
    courtyard?.scenery(g,time,open);
    const index=time<5?0:Math.min(pages.length-1,time<5+prints.length*3.5?1+Math.floor((time-5)/3.5):1+prints.length+Math.floor((time-5-prints.length*3.5)/5));
    const start=index===0?0:5+Math.min(index-1,prints.length)*3.5+Math.max(0,index-1-prints.length)*5;
    const flip=index?ease((time-start)/.96):1;
    const size=.82+.07*open+.008*Math.sin(time*1.5);
    g.save();
    if(style==="deck"){
      // Per-page entrance, lift and settle around the lower corner of the card.
      const arrive=index?flip:.65+.35*open;
      if(index&&arrive<1){
        g.save();g.rotate(-.26*arrive);g.globalAlpha=1-arrive;
        project(g,pages[index-1]!,0,.5,0,size*(1-.2*arrive));g.restore();
      }
      const lift=1-arrive;
      g.translate(182*lift,630*lift);g.rotate(.58*lift-.036*Math.sin((time-start)*1.4));
    }
    g.shadowColor="#0009";g.shadowBlur=35;g.shadowOffsetY=16;g.fillStyle="#140f12";
    g.fillRect(-200*size,-250*size,400*size,500*size);g.shadowBlur=0;g.shadowOffsetY=0;
    if(style==="ripple"&&(index?flip:open)<1)shutters(g,pages[index]!,pages[index-1],index?flip:open,size);
    else project(g,pages[index]!,0,.5,0,size);
    if(flip<1&&style!=="deck"&&style!=="ripple"){
      g.fillStyle="rgba(0,0,0,"+(.4*(1-flip))+")";g.fillRect(-200*size,-250*size,400*size,500*size);
      project(g,pages[index-1]!,-200*size,0,flip*Math.PI/2,size);
    }
    g.restore();
    if(open<1&&style!=="deck"&&style!=="ripple"){
      const span=courtyard?1.44:size;
      (courtyard?.panels??doors).forEach((d,i)=>project(g,d,(i?1:-1)*200*span,i,open*(i?-1:1)*Math.PI/2,span));
    }
    g.textAlign="center";g.fillStyle=courtyard?"#621937":"#ffe4b1";g.font="600 16px Georgia, 'Noto Sans Tamil Variable',serif";
    g.globalAlpha=index===0?(courtyard?open:1):ease((flip-.85)/.15);
    g.fillText(index===0?(lang==="ta"?"அன்புடன் அழைக்கிறோம்":"You’re invited"):index<=prints.length?(lines[1]||lines[0]!):(lang==="ta"?"வருக வருக":"See you there"),0,-275,335);
    g.globalAlpha=1;

  }
  return {render,duration,palace:!!palace,errors:[...new Set(errors)],named:!!lines[1]};
}
