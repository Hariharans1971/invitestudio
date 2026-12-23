// These are registry IDs. Every surface uses the same type, layout and print artwork.
export const editions = [
  ["wedding-08","Palace vows","Aarav & Meera","Together with our families","Udaipur"],
  ["engagement-07","Peacock garden","Riya & Arjun","Join us for our engagement","Chennai"],
  ["wedding-09","Blush botanicals","Ananya & Vihaan","We’re getting married","The Rose Garden"],
  ["housewarming-06","Marigold doorway","Our new home","Come celebrate with us","Coimbatore"],
  ["birthday-08","Birthday bear","Aanya turns one","Join us for cake and fun","Maple Garden"],
  ["baby-shower-01","Little dreamer","Oh, baby!","A little one is on the way","Jasmine Hall"],
  ["reception-01","Midnight gold","Diya & Akash","An evening of celebration","The Grand Ballroom"],
  ["anniversary-01","Lemon coast","Leela & Hari","Celebrating 25 years","Ocean Terrace"],
  ["wedding-10","Temple bells","Kavin & Nila","Join us for our wedding","Madurai"],
  ["naming-ceremony-01","Rose cradle","Little Anika","Celebrate our little one","Chennai"],
  ["festival-01","Festival of lights","Diwali","An evening of light and joy","Lotus Garden"],
  ["graduation-01","Golden tassel","Class of 2027","Join us to celebrate Priya","Auditorium"]
] as const;
export const editionIds:string[]=editions.map(e=>e[0]);
export function occasion(id:string){
  return id==="celebration-01"?"anniversary":id.replace(/-\d+$/,"");
}
export const signature = "'Great Vibes', 'Noto Sans Tamil Variable', cursive";
const sheets = new Map<string,Promise<HTMLImageElement>>();
const loaded:HTMLImageElement[]=[];
export async function loadEdition(index:number){
  const src=index<4?"/art.webp":index<8?"/party.webp":"/festive.webp";
  if(!sheets.has(src)){
    const img=new Image();
    img.src=src;
    sheets.set(src,img.decode().then(()=>img).catch(error=>{sheets.delete(src);throw error}));
  }
  const [sheet]=await Promise.all([sheets.get(src)!,document.fonts.load("48px "+signature,"Invite"),document.fonts.load("500 18px 'Noto Sans Tamil Variable'","தமிழ்")]);
  loaded[index]=sheet;
  return sheet;
}
export function paintEdition(ctx:CanvasRenderingContext2D,index:number){
  const sheet=loaded[index];
  if(!sheet)return;
  const w=sheet.naturalWidth/2,h=sheet.naturalHeight/2;
  ctx.drawImage(sheet,w*(index%2)+2,Math.floor(index%4/2)*h+2,w-4,h-4,0,0,400,500);
  return sheet;
}
