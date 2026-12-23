// The door surface is divided into narrow columns for perspective projection by film.ts.
export async function palaceFilm(){
  const door=new Image(),view=new Image();
  door.src="/door.webp";view.src="/courtyard.webp";
  await Promise.all([door.decode(),view.decode()]);
  const panels=[false,true].map(right=>{
    const panel=document.createElement("canvas");
    panel.width=400;panel.height=1000;
    const ctx=panel.getContext("2d")!;
    if(right){ctx.translate(400,0);ctx.scale(-1,1)}
    ctx.drawImage(door,0,0,400,1000);
    return panel;
  });
  function scenery(g:CanvasRenderingContext2D,time:number,open:number){
    const height=724+open*65,width=height*view.naturalWidth/view.naturalHeight;
    g.drawImage(view,-width/2,360-height,width,height);
    for(let i=1;i<=24;i++){
      const phase=time*.81+i*9.21;
      const x=Math.sin(i*19)*185+Math.sin(phase)*21;
      const y=(i*89+time*(18+i%7))%740-370;
      g.fillStyle=i%3?"#db749799":"#d3913bbd";
      g.beginPath();g.ellipse(x,y,1.3+Math.abs(Math.sin(phase)),4,phase,0,Math.PI*2);g.fill();
    }
  }
  return {panels,scenery};
}
