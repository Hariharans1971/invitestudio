"use client";
import {useEffect,useRef} from "react";
import * as THREE from "three";

// Keep the flat print visible until WebGL has uploaded both faces. No guest route imports Three.
export function Model({src,place,back}:{src:string;place:string;back:boolean}){
 const mount=useRef<HTMLDivElement>(null);
 const flip=useRef(back);
 useEffect(()=>{flip.current=back},[back]);
 useEffect(()=>{
   const el=mount.current!;
   const canvas=document.createElement("canvas");
   if(!canvas.getContext("webgl2",{alpha:true,antialias:true}))return;
   let renderer:THREE.WebGLRenderer;
   try{renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true})}catch{return}
   const scene=new THREE.Scene();
   const camera=new THREE.PerspectiveCamera(36,1,.1,100);
   camera.position.z=6.65;
   const reverse=document.createElement("canvas");reverse.width=640;reverse.height=800;
   const ctx=reverse.getContext("2d")!;
   ctx.fillStyle="#104544";ctx.fillRect(0,0,640,800);
   ctx.strokeStyle="#dcbb80";ctx.lineWidth=3;
   ctx.strokeRect(21,21,598,758);ctx.strokeRect(34,34,572,732);
   ctx.fillStyle="#fff1cf";ctx.textAlign="center";
   ctx.font="italic 62px Georgia";ctx.fillText("Join us",320,244);
   ctx.font="32px Georgia";ctx.fillText("14 August 2027",320,382);
   ctx.font="26px Georgia";ctx.fillText("6 PM   ·   "+place,320,441,524);
   ctx.fillStyle="#d6b685";ctx.fillText("✦",320,575);
   const rear=new THREE.CanvasTexture(reverse);rear.colorSpace=THREE.SRGBColorSpace;
   let ready=false,disposed=false;
   const front=new THREE.TextureLoader().load(src,()=>{ready=true});
   front.colorSpace=THREE.SRGBColorSpace;
   front.anisotropy=Math.min(6,renderer.capabilities.getMaxAnisotropy());
   const edge=new THREE.MeshStandardMaterial({color:0xdfac5c,metalness:.7,roughness:.34});
   const ink=new THREE.MeshBasicMaterial({map:front}),other=new THREE.MeshBasicMaterial({map:rear});
   const paper=new THREE.Mesh(new THREE.BoxGeometry(3.2,4,.044),[edge,edge,edge,edge,ink,other]);
   scene.add(paper,new THREE.AmbientLight(0xffe7cb,2.3));
   const light=new THREE.DirectionalLight(0xffffff,3);light.position.set(1,3,5);scene.add(light);
   renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
   const resize=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix()};
   const observer=new ResizeObserver(resize);observer.observe(el);resize();
   canvas.style.pointerEvents="none";
   function unavailable(){canvas.remove();el.parentElement?.removeAttribute("data-rendered");ready=false}
   canvas.addEventListener("webglcontextlost",unavailable);
   let pointerX=0,pointerY=0,frame=0,displayed=false;
   const parent=el.parentElement!;
   function move(e:PointerEvent){
     const bounds=parent.getBoundingClientRect();
     pointerX=(e.clientX-bounds.left)/bounds.width-.5;
     pointerY=(e.clientY-bounds.top)/bounds.height-.5;
   }
   function center(){pointerX=pointerY=0}
   parent.addEventListener("pointermove",move);parent.addEventListener("pointerleave",center);
   let last=0,visible=true;
   const viewport=new IntersectionObserver(([e])=>{visible=!!e?.isIntersecting});
   viewport.observe(parent);
   function tick(time:number){
     if(disposed)return;
     frame=requestAnimationFrame(tick);
     if(!ready||!visible)return;
     const delta=Math.min(time-last,65);last=time;
     const blend=1-Math.exp(-delta*.006);
     const a=(flip.current?Math.PI:0)+pointerX*.72+Math.sin(time/1300)*.085;
     paper.rotation.y+=(a-paper.rotation.y)*blend;
     paper.rotation.x+=(-pointerY*.49-paper.rotation.x)*blend;
     paper.position.y=.042*Math.sin(time/760);
     renderer.render(scene,camera);
     if(!displayed){el.appendChild(canvas);parent.dataset.rendered="true";displayed=true}
   }
   frame=requestAnimationFrame(tick);
   return ()=>{
     disposed=true;cancelAnimationFrame(frame);observer.disconnect();viewport.disconnect();
     parent.removeEventListener("pointermove",move);parent.removeEventListener("pointerleave",center);
     canvas.removeEventListener("webglcontextlost",unavailable);unavailable();
     paper.geometry.dispose();[front,rear,ink,other,edge].forEach(x=>x.dispose());renderer.dispose();
   };
 },[src,place]);
 return <div className="real-paper" ref={mount}/>;
}
