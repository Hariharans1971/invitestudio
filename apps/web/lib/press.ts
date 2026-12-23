import {editions,editionIds,signature} from "./heritage";
import {folios,folioRows,paintPaper,folioInk} from "./folio";
import {same,birthdays,eventLabel,tamilOccasions} from "./wording";
import {photos,photoTitles,photoFace,center,type Crop} from "./photography";
import type { InvitationContent as Card } from "./api";

// Coolors starting swatches EF476F / FFD166 / 06D6A0, with dark text partners.
export const inks = [
  ["Cherry","ffbbcf","500727","ce1645","ffed9e","fd6c41"],
  ["Marigold","ffd166","39142e","ef476f","fff4de","753457"],
  ["Lagoon","093e3a","fff5d9","06d6a0","ffd166","ff8179"],
  ["Orchid","e2d2ff","381a52","8230ad","faff8b","fb638b"],
  ["Lime","d5fa7c","182e1f","157451","fffce6","ff7951"],
  ["Mulberry","520d40","fff4de","ff8097","ffd166","b99bff"],
  ["Pool","a8f0de","142c31","018070","fffcde","fc714b"],
  ["Papaya","ffad75","401134","bb1241","ffed91","ffdee7"]
] as const;
export const styles = ["Sunset","Ribbon","Night lights","Candles and cake","Postmark","Vinyl club","Beach club","Townhouse","Cherry satin","Orbit","Mountain pass","Bauhaus",...photoTitles,"Balloon parade","Cinema ticket","Lake palace","Jasmine at dusk","Garden veranda",...editions.map(e=>e[1])];
export const ids = ["wedding-01","engagement-01","wedding-02","birthday-01","wedding-03","birthday-02","engagement-02","housewarming-01","birthday-03","wedding-04","housewarming-02","engagement-03",...photos,"birthday-06","birthday-07","wedding-07","engagement-05","housewarming-04",...editionIds];
export function design(id:string){
  const i=ids.indexOf(id);
  return i>=0?i:[...id].reduce((a,c)=>a*31%997+c.charCodeAt(0),0)%12;
}
export function palette(index:number,id="default"){
  const [name,bg,fg,accent]=inks[index%inks.length]!;
  return {id,name,bg:"#"+bg,fg:"#"+fg,accent:"#"+accent};
}
export function baseInk(id:string){
  return [0,1,2,3,4,5,6,7,1,3,6,0,0,3,7,6,5,2,6,5,0,2,6][design(id)]??0;
}
export function colors(id:string,key:string){
  const ix=["default","blush","coral","sage","teal","crimson","peach","obsidian"].indexOf(key);
  const tile=folios.indexOf(id);if(tile>=0)return folioInk(tile,Math.max(0,ix),key);
  return palette(baseInk(id)+Math.max(ix,0),key);
}
export type Paint={bg:string;fg:string;accent:string};
export function linesOf(c:Card,lang:"en"|"ta"="en",index=0){
  const read=(s?:Card["names"])=>s?.[lang]||s?.en||s?.ta||"";
  const e=c.ceremonies[index];
  const v=c.venues.find(x=>x.id===e?.venueId);
  const day=e?.date?new Date(e.date+"T12:00:00") : null;
  const date=day&&Number.isFinite(+day)?day.toLocaleDateString(lang==="ta"?"ta-IN":"en-GB",{day:"numeric",month:"short",year:"numeric"}):"";
  const headline=read(c.names).trim();
  const event=eventLabel(read(e?.name),headline,lang==="ta"?(tamilOccasions[c.category]??c.category):c.category);
  const message=read(c.familyLines[0]).trim();
  return [same(event,headline)?"":event,headline,
    same(message,headline)||same(message,event)?"":message,
    [date,e?.startTime].filter(Boolean).join(" - "),read(v?.name)||v?.address||""];
}
export function draw(canvas:HTMLCanvasElement,id:string,p:Paint,lines:string[],size=720,photo?:HTMLImageElement,crop:Crop=center,typography="default"){
  canvas.width=size;canvas.height=size*1.25;
  const ctx=canvas.getContext("2d")!;
  ctx.scale(size/400,size/400);
  const {bg,fg,accent:a}=p;
  const sw=inks.find(i=>"#"+i[1]===bg)??inks[baseInk(id)]!;
  const b="#"+sw[4],d="#"+sw[5];
  function box(x:number,y:number,w:number,h:number,c:string){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
  function dot(x:number,y:number,r:number,c:string){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()}
  function shape(s:string,c:string){ctx.fillStyle=c;ctx.fill(new Path2D(s))}
  function stroke(s:string,c:string,w:number){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke(new Path2D(s))}
  box(0,0,400,500,bg);
  const kind=design(id);
  const photographic=photos.includes(id)||!!photo;
  const tile=folios.indexOf(id);
  if(tile>=0)paintPaper(ctx,tile,photo,crop);
  else if(photographic){if(photo)photoFace(ctx,photo,kind-12,fg,a,crop)}else switch(kind){
    case 18:
      for(let i=0;i<7;i++){
        const x=20+i*60,y=[32,65,36,52,30,65,34][i]!;
        stroke("M"+x+" "+(y+32)+" q-11 10 0 20 t0 19",fg,1.4);
        ctx.beginPath();ctx.ellipse(x,y,27,34,0,0,Math.PI*2);ctx.fillStyle=[a,b,d,fg,d,b,a][i]!;ctx.fill();
        stroke("M"+(x-14)+" "+(y-6)+" q0 -10 9 -14",bg,3);
        shape("M"+x+" "+(y+32)+" l-5 7 h10 Z",[a,b,d,fg,d,b,a][i]!);
      }
      for(let i=0;i<11;i++)dot(i*40,488-(i%2)*20,34,i%2?d:b);
      break;
    case 19:
      box(0,0,400,23,fg);box(0,477,400,23,fg);
      for(let j=0;j<17;j++)for(const y of [7,484])box(j*24+3,y,13,9,bg);
      for(let j=0;j<11;j++){const x=149+j*10;dot(x,57-(j%3)*7,12,j%2?b:d)}
      shape("M137 59 H263 L246 131 H154 Z",a);
      for(let j=0;j<4;j++)shape("M"+(146+j*27)+" 59 h13 l"+(9-j*6)+" 72 h-10 Z",b);
      for(let j=0;j<40;j++)box(10*j,444,6,2,fg);
      for(const x of [0,400])dot(x,445,15,a);
      break;
    case 0:
      dot(200,66,57,b);
      for(let i=0;i<5;i++)box(140,64+i*12,120,2+i,bg);
      shape("M0 29 Q106 12 203 120 Q279 20 400 0V137H0Z",d);
      shape("M0 95 Q74 39 204 112 Q295 154 400 41 V139H0Z",a);
      shape("M0 434 Q104 522 254 442 Q345 398 400 455 V500H0Z",a);
      shape("M0 468 Q80 427 200 477 T400 448 V500H0Z",d);break;
    case 1:
      for(const y of [0,458]) for(let j=0;j<4;j++)
        stroke("M-25 "+(y+7+j*19)+(y?" q98 55 225 0 t225 0":" q98 112 225 0 t225 0"),[a,fg,d,a][j]!,13);
      break;
    case 2:
      dot(200,66,48,b);dot(218,52,45,bg);
      for(let i=0;i<75;i++)dot((71*i)%400,(i*43)%122,i%3+0.6,[a,b,d][i%3]!);
      for(let i=0;i<15;i++){const h=24+i*73%48;box(28*i,500-h,26,h,a);for(let k=0;k<3;k++)box(28*i+6,508-h+k*11,5,4,b)}
      break;
    case 3:
      for(let j=0;j<5;j++){const x=144+j*28;box(x,42,8,33,j%2?d:a);dot(x+4,33,5,b)}
      box(117,75,166,56,d);box(117,96,166,10,b);box(100,130,200,6,fg);
      for(let j=0;j<11;j++)dot(125+j*15,79,8,b);
      for(let j=0;j<30;j++)box((j*47)%400,438+j*37%62,9,14,[a,b,d][j%3]!);
      break;
    case 4:
      ctx.setLineDash([6,6]);ctx.strokeStyle=fg;ctx.lineWidth=2;ctx.strokeRect(14,14,372,472);ctx.setLineDash([]);
      box(55,34,118,88,a);shape("M55 34 L114 87 173 34Z",b);
      for(let i=0;i<4;i++)stroke("M150 "+(48+i*14)+" q46 -24 91 0 t96 0",fg,2);
      dot(300,86,43,d);dot(300,86,32,b);dot(300,86,16,a);box(48,449,304,6,fg);break;
    case 5:
      dot(200,-25,160,fg);
      for(let i=0;i<9;i++)dot(200,-25,153-9*i,i%2?fg:a);
      dot(200,-25,78,d);dot(200,-25,65,bg);dot(200,-25,50,b);
      for(let i=0;i<51;i++)box(i*8,500-(i*43%64),5,68,i%2?d:b);break;
    case 6:
      for(let i=0;i<9;i++){box(46*i,0,46,70,i%2?a:b);dot(46*i+23,70,23,i%2?a:b)}
      for(let i=0;i<3;i++)stroke("M-10 "+(443+21*i)+" q25 -17 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0",i===1?d:a,8);break;
    case 7:
      dot(288,55,37,b);
      for(let i=0;i<5;i++){ctx.save();ctx.translate(25+i*70,55-(i%2)*22);shape("M0 26 L34 0 68 26 V76 H0Z",[d,a,b][i%3]!);box(23,40,19,36,fg);dot(36,59,2,b);ctx.restore()}
      for(let j=0;j<3;j++)for(let i=0;i<16;i++)box(i*25,431+j*25,25,25,(i+j)%2?a:b);break;
    case 8:
      for(let i=0;i<8;i++){const x=i*55;stroke("M"+x+" -10 q-46 66 0 54 t0 78",[a,d,fg][i%3]!,6);dot(x,456+(i%2)*18,14,[fg,d,a][i%3]!)}break;
    case 9:
      dot(200,68,58,a);ctx.save();ctx.translate(200,68);ctx.rotate(-0.26);ctx.scale(1,0.19);dot(0,0,149,b);dot(0,0,116,a);ctx.restore();
      for(let i=0;i<7;i++)dot(50*i+46,460,8+i*2,i%2?a:fg);break;
    case 10:
      dot(260,54,49,d);shape("M0 130 L102 15 222 130 320 40 400 108 V135H0Z",a);shape("M55 68 L102 15 151 62 110 50 91 63 80 52Z",b);
      shape("M0 500 L84 430 210 489 296 445 400 480 V500Z",fg);break;
    default:
      for(let i=0;i<5;i++){box(80*i,0,80,80,[a,b,d,fg,a][i]!);dot(40+i*80,80,40,[b,d,fg,a,b][i]!);box(i*80,444,80,56,[fg,a,d,b,a][i]!)}
  }

  const font=getComputedStyle(document.body).fontFamily;
  const overflow:string[]=[];
  const left=photographic?kind===14||kind===16:kind===4||kind===11;
  ctx.textAlign=left?"left":"center";ctx.textBaseline="middle";ctx.fillStyle=fg;
  const rows=tile>=0?folioRows(tile):photographic?[[248,17,26],[303,43,72],[362,18,34],[406,21,35],[448,18,36]]:[[165,18,22],[232,44,88],[306,19,35],[358,23,35],[401,19,40]];
  lines.forEach((value,i)=>{
    const [y,max,h]=rows[i]!;
    const line=i===0?value.toUpperCase():value;
    if(!line)return;
    if(tile>=0&&i===0)ctx.letterSpacing="1px";
    const width=tile>=4?(i===0?186:i>=3?202:257):tile>=0?(i===0?224:i===4?236:288):332;
    let px=max!,parts=[line];
    for(;px>=14;px--){
      ctx.font=tile>=4?(i===1&&typography!=="classic"?px+"px "+signature:(i===1?"bold ":"")+px+"px Georgia, 'Noto Sans Tamil Variable', serif"):(tile>=0||typography==="classic")&&i===1?"600 "+px+"px Georgia, 'Times New Roman', serif":(i===1?800:i===2?500:700)+" "+px+"px "+font;
      if(tile>=4&&i===1&&/[அ-௺]/.test(line)&&px>32)continue;
      if(ctx.measureText(line).width<=width){parts=[line];break}
      parts=[];
      for(const word of line.split(/\s+/)){
        const last=parts.at(-1);
        if(last&&ctx.measureText(last+" "+word).width<=width)parts[parts.length-1]=last+" "+word;
        else parts.push(word);
      }
      if(parts.length*px*1.16<=h!&&parts.every(t=>ctx.measureText(t).width<=width))break;
    }
    if(px<14){overflow.push(["Event","Headline","Message","Date","Venue"][i]!);parts=["Shorten this text"];px=14}
    parts.forEach((t,k)=>ctx.fillText(t,left?34:200,y!+(k-(parts.length-1)/2)*px*1.16));
    if(tile>=0&&i===0)ctx.letterSpacing="0px";
  });
  return overflow;
}
