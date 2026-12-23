import type {agenda} from "./itinerary";

// Render only in the guest's browser. No names or addresses go to a QR service.
export async function phonePass(rows:ReturnType<typeof agenda>,ta:boolean){
  const canvas=document.createElement("canvas");
  const c=canvas.getContext("2d")!;
  const family="'Plus Jakarta Sans Variable','Noto Sans Tamil Variable',sans-serif";
  await Promise.all([document.fonts.load("600 30px "+family,"Aதமிழ்"),document.fonts.ready]);
  const blocks:{lines:string[];size:number;y:number;color:string}[]=[];
  const codes:{url:string;y:number}[]=[];
  let y=90;
  function add(text:string,width:number,size:number,color:string){
    if(!text)return;
    c.font="600 "+size+"px "+family;
    const lines:string[]=[];
    let line="";
    const letters=new Intl.Segmenter(ta?"ta":"en",{granularity:"grapheme"});
    for(const word of text.trim().split(/\s+/)){
      if(c.measureText(line+" "+word).width>width&&line){lines.push(line);line=""}
      if(line)line+=" ";
      for(const {segment} of letters.segment(word)){
        if(c.measureText(line+segment).width>width&&line){lines.push(line);line=""}
        line+=segment;
      }
    }
    if(line)lines.push(line);
    blocks.push({lines,size,y,color});y+=lines.length*size*1.5+6;
  }
  const wine="#902144",dark="#321e26";
  add(ta?"என் நிகழ்ச்சிகள்":"MY DAY    /    INVITESTUDIO",930,29,wine);
  add(rows[0]!.title,930,54,dark);
  const dividers:number[]=[];
  for(const row of rows){
    dividers.push(y);y+=74;
    const start=y;
    const width=row.map?698:930;
    add(row.name,width,42,wine);
    add(row.label,width,32,dark);
    add(row.place,width,31,dark);
    if(row.map){
      codes.push({url:row.map,y:start-42});
      y=Math.max(start+174,y);
    }
  }
  y+=40;
  add(ta?"நேரம் இந்திய நேரப்படி. மாற்றங்களுக்கு அழைப்பிதழைப் பார்க்கவும்.":"Times in India · Check your invitation for updates.",930,26,wine);
  if(y>12000)throw Error("Too long");
  canvas.width=1080;canvas.height=Math.max(1350,y+66);
  c.fillStyle="#fff9ef";c.fillRect(0,0,canvas.width,canvas.height);
  c.strokeStyle="#c6935b";c.lineWidth=3;c.strokeRect(27,27,1026,canvas.height-54);
  for(const top of dividers){c.beginPath();c.moveTo(72,top);c.lineTo(1008,top);c.stroke()}
  for(const b of blocks){
    c.fillStyle=b.color;c.font="600 "+b.size+"px "+family;
    b.lines.forEach((line,i)=>c.fillText(line,72,b.y+b.size*1.5*i));
  }
  if(codes.length){
    const qr=await import("qrcode");
    for(const code of codes){
      const image=await qr.toCanvas(code.url,{width:210,margin:3});
      c.drawImage(image,798,code.y,210,210);
    }
  }
  return new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject()));
}
