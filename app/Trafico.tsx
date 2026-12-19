"use client";
import {useEffect,useRef} from "react";

const paths=Array.from({length:29},(_,i)=>({
 side:i%3===0?1:-1,lanes:i%5,speed:.71+((i*17)%21)/27,offset:((i*61)%97)/97,tail:.061+(i%5)*.018
}));
export default function Trafico(){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const canvas=ref.current,ctx=canvas?.getContext("2d");
  if(!canvas||!ctx)return;
  const media=matchMedia("(prefers-reduced-motion: reduce)"),vertical=matchMedia("(max-width:700px) and (orientation:portrait)");
  let width=0,height=0,k=1,ox=0,oy=0,frame=0,last=-Infinity;
  const size=()=>{
   const d=canvas.getBoundingClientRect(),pr=Math.min(devicePixelRatio||1,1.45);
   width=d.width;height=d.height;canvas.width=Math.ceil(width*pr);canvas.height=Math.ceil(height*pr);
   ctx.setTransform(pr,0,0,pr,0,0);
   k=(vertical.matches?Math.min:Math.max)(width/1536,height/1024);ox=(width-1536*k)/2;oy=height-1024*k;
  };
  function paint(now:number){
   frame=0;
   if(document.hidden||media.matches)return;
   if(now-last>30){
    last=now;ctx!.clearRect(0,0,width,height);ctx!.globalCompositeOperation="lighter";ctx!.lineCap="round";
    for(const x of paths){
     const p=(now*.001*x.speed+x.offset)%1,z=x.side===1?1-p:p,q=Math.max(0,Math.min(1,z+x.side*x.tail));
     const route=(d:number)=>{
      const e=d**1.75,a=x.side===1?988+x.lanes*2:958-x.lanes*1.15,b=x.side===1?1118+x.lanes*26:822+x.lanes*15;
      return [ox+(a+(b-a)*e+x.side*13*Math.sin(Math.PI*e))*k,oy+(761+278*e)*k] as const;
     };
     if(Math.abs(z-q)<.008)continue;
     const [sx,sy]=route(q),[ex,ey]=route(z);const g=ctx!.createLinearGradient(sx,sy,ex,ey);
     g.addColorStop(0,"transparent");g.addColorStop(.55,x.side===1?"#ff66467a":"#ffc88f84");g.addColorStop(1,x.side===1?"#ff9675da":"#fff4d8e2");
     ctx!.globalAlpha=Math.min(1,p*13,(1-p)*12);ctx!.strokeStyle=g;ctx!.lineWidth=Math.max(.66,(1.02+1.8*z)*k);
     ctx!.beginPath();ctx!.moveTo(sx,sy);ctx!.lineTo(ex,ey);ctx!.stroke();
    }
    ctx!.globalAlpha=1;ctx!.globalCompositeOperation="source-over";
   }
   frame=requestAnimationFrame(paint);
  }
  const resume=()=>{cancelAnimationFrame(frame);size();ctx.clearRect(0,0,width,height);if(!media.matches&&!document.hidden)frame=requestAnimationFrame(paint)};
  const resize=new ResizeObserver(resume);resize.observe(canvas);document.addEventListener("visibilitychange",resume);media.addEventListener("change",resume);resume();
  return()=>{cancelAnimationFrame(frame);resize.disconnect();document.removeEventListener("visibilitychange",resume);media.removeEventListener("change",resume)};
 },[]);
 return <canvas ref={ref} className="tránsito-portada" aria-hidden="true"/>;
}
