"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Repeat2 } from "lucide-react";

const tiles = [
 ["sheet",0,"Argentina"],["archive",0,"Argentina"],["sheet",1,"Argentina"],
 ["sheet",2,"Más alcance"],["sheet",3,"Más alcance"],["sheet",4,"Más alcance"],
 ["archive",1,"IA en acción"],["sheet",5,"IA en acción"],["sheet",7,"IA en acción"],
 ["sheet",6,"Confianza"],["archive",2,"Confianza"],["sheet",8,"Confianza"],
] as const;

function Flashback({index}:{index:number}) {
 const [row,i,word]=tiles[index];
 const area = row==="archive" ? [i*512+2,2,508,1020] : [(i%3)*512+2,Math.floor(i/3)*341+2,508,337];
 return <>
  <svg className="cierre-recap-asset" viewBox={area.join(" ")} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
   <image width="1536" height="1024" href={row==="archive"?"/recap-2026-tres.webp":"/recap-2026-nueve.webp"}/>
  </svg>
  <div className="cierre-recap-shade" aria-hidden="true"/>
  <div className="cierre-recap-copy"><p>TELUS DIGITAL · 2026</p><h2 key={word}>{word}</h2><div className="cierre-progress" aria-hidden="true"/></div>
 </>;
}
export function Cierre({mode,early,started,enter,replay,back}:{mode:"live"|"test";early:boolean;started:boolean;enter:()=>void;replay:()=>void;back:()=>void}) {
 const [step,set]=useState(0);
 const [details,setDetails]=useState(false);
 const finish=useRef<HTMLHeadingElement>(null);
 const forced=useRef(false),origin=useRef<number|null>(null),confirmed=useRef<number|null>(null);
 useEffect(()=>{
  const preference=matchMedia("(prefers-reduced-motion: reduce)");
  let raf=0;
  const draw=(t:number)=>{
   if(forced.current)return;
   if(preference.matches&&(started||mode==="test")){set(6000);return}
   origin.current??=t;
   let elapsed=t-origin.current;
   if(early&&mode==="live"){
    if(!started)elapsed=Math.min(2950,elapsed);
    else{confirmed.current??=t;elapsed=3000+t-confirmed.current}
   }
   set(Math.min(6000,Math.floor(elapsed/45)*45));
   if(elapsed<6030)raf=requestAnimationFrame(draw);
  };
  raf=requestAnimationFrame(draw);
  return()=>cancelAnimationFrame(raf);
 },[early,mode,started]);
 const arrived=step>=6000, rush=step<3000;
 useEffect(()=>{if(arrived)finish.current?.focus({preventScroll:true})},[arrived]);
 return <section className={"cierre "+(arrived?"cierre-final":rush?"cierre-rush":"cierre-montaje")} aria-label="Celebración de Año Nuevo">
  {rush?<><div className="cierre-carretera" aria-hidden="true"/><div className="cierre-count"><p>BUENOS AIRES · 23:59</p><strong key={3-Math.floor(step/1000)}>{3-Math.floor(step/1000)}</strong></div></>:
   !arrived?<Flashback index={Math.min(11,Math.floor((step-3000)/250))}/>:
   <div className="cierre-saludo"><p>FELIZ AÑO NUEVO · TELUS DIGITAL</p><div className="cierre-ano" aria-hidden="true">2027</div>
    <h2 ref={finish} tabIndex={-1}>Que no quede en un deseo.</h2>
    <button type="button" className="gold" onClick={enter}>Escribir mi deseo <ArrowRight aria-hidden="true"/></button>
    <button type="button" className="cierre-fuentes" onClick={()=>setDetails(!details)} aria-expanded={details}>Ver los hitos y sus fuentes</button>
    {details&&<div className="cierre-fuentes-lista"><p>Hitos públicos de TELUS Digital. Las imágenes son ilustrativas.</p>
     <a href="https://www.telusdigital.com/about/newsroom/telus-digital-expands-in-asia-and-argentina-to-meet-growing-demand-for-ai-and-cx-solutions" target="_blank" rel="noreferrer">Expansión en Argentina y Asia-Pacífico</a>
     <a href="https://www.telusdigital.com/about/newsroom/telus-digital-partners-with-cresta-to-deliver-ai-agents-and-augment-human-agents-in-customer-experience" target="_blank" rel="noreferrer">Alianza con Cresta</a>
     <a href="https://www.telusdigital.com/about/newsroom/telus-digital-named-leader-in-2026-nelsonhall-neat-evaluation-for-ai-enablement-services" target="_blank" rel="noreferrer">Reconocimiento en habilitación de IA</a>
     <a href="https://www.telusdigital.com/about/awards" target="_blank" rel="noreferrer">Premios y reconocimientos 2026</a>
    </div>}
   </div>}
  <div className="cierre-controls">
   {arrived?<button type="button" onClick={replay}><Repeat2 aria-hidden="true"/> Volver a ver</button>:
    <button type="button" onClick={()=>{if(started||mode==="test"){forced.current=true;set(6000)}else back()}}>Saltar</button>}
   {mode==="test"&&<button type="button" onClick={back}>Salir del tester</button>}
  </div>
 </section>;
}
