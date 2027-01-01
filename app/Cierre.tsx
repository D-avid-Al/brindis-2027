"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Repeat2 } from "lucide-react";
import Fireworks from "./Fireworks";

type Phase = "countdown" | "story" | "greeting";
type Props = {early:boolean; started:boolean; enter:()=>void; back:()=>void};
const welcomeKey="brindis:2027:tech-celebration-v2";
const asset=(vertical:boolean,poster=false)=>`/medianoche/tech-2027/${poster?"poster":"montaje"}-${vertical?"vertical":"wide"}.${poster?"jpg":"mp4"}`;
function initial(early:boolean,started:boolean):Phase {
  if(early||!started)return "countdown";
  if(typeof window==="undefined")return "greeting";
  try {if(sessionStorage.getItem(welcomeKey))return "greeting"}catch{}
  return "story";
}
function Montage({finish}:{finish:()=>void}){
  const [vertical]=useState(()=>typeof window!=="undefined"&&matchMedia("(orientation:portrait)").matches);
  useEffect(()=>{
    const pref=matchMedia("(prefers-reduced-motion: reduce)");
    if(pref.matches){finish();return}
    const skip=()=>{if(pref.matches)finish()};
    pref.addEventListener("change",skip);
    const timeout=window.setTimeout(finish,8000);
    return()=>{clearTimeout(timeout);pref.removeEventListener("change",skip)};
  },[finish]);
  return <section className="cierre cierre-fotos" aria-label="Hitos tecnológicos de TELUS Digital 2026">
    <video className="medianoche-video" src={asset(vertical)} poster={asset(vertical,true)} muted autoPlay playsInline preload="auto" onEnded={finish} onError={finish}/>
    <button type="button" className="medianoche-skip" onClick={finish}>Saltar <ArrowRight aria-hidden="true"/></button>
  </section>
}
const confetti=Array.from({length:42},(_,i)=>({left:(i*37+13)%100,delay:(i%11)*.14,rotate:(i*53)%360,color:["#dbfcb5","#e8c9ff","#cdb0ff","#ffeab7"][i%4],width:3+i%5}));
function Confetti(){
 return <div className="year-confetti" aria-hidden="true">{confetti.map((p,i)=><i key={i} style={{left:p.left+"%",width:p.width,height:p.width*2,background:p.color,animationDelay:p.delay+"s",rotate:p.rotate+"deg"}}/>)}</div>
}
export function Cierre({early,started,enter,back}:Props){
 const [phase,setPhase]=useState<Phase>(()=>initial(early,started));
 const [remaining,setRemaining]=useState(3);
 const [settled,setSettled]=useState(false);
 const heading=useRef<HTMLHeadingElement>(null), origin=useRef<number|null>(null);
 const greet=useCallback(()=>{try{sessionStorage.setItem(welcomeKey,"1")}catch{}setPhase("greeting")},[]);
 useEffect(()=>{
  if(phase!=="countdown")return;
  let frame=0;const pref=matchMedia("(prefers-reduced-motion: reduce)");
  const draw=(now:number)=>{origin.current??=now;const elapsed=now-origin.current;
    if(started){if(pref.matches)greet();else setPhase("story");return}
    setRemaining(Math.max(1,3-Math.floor(elapsed/1000)));
    if(elapsed<3000)frame=requestAnimationFrame(draw);
  };
  frame=requestAnimationFrame(draw);return()=>cancelAnimationFrame(frame);
 },[started,phase,greet]);
 useEffect(()=>{
  if(phase!=="greeting"){setSettled(false);return}
  heading.current?.focus({preventScroll:true});
  const timeout=window.setTimeout(()=>setSettled(true),12000);
  return()=>clearTimeout(timeout);
 },[phase]);
 if(phase==="story")return <Montage finish={greet}/>;
 const arrived=phase==="greeting";
 return <section className={`cierre ${arrived?"cierre-final cierre-fiesta":"cierre-rush"}`} aria-label="Celebración de Año Nuevo">
 {arrived?<>
   <Fireworks active finale still={settled}/>
   <Confetti/>
   <header className="celebration-brand"><span className="telus-dot" aria-hidden="true"/>TELUS Digital <span>Buenos Aires</span></header>
   <div className="cierre-saludo">
     <p className="cierre-eyebrow">¡Feliz año, equipo!</p>
     <h2 ref={heading} tabIndex={-1} className="cierre-feliz" aria-label="Feliz 2027"><span className="cierre-ano">2027</span><span aria-hidden="true" className="year-spark">✦</span></h2>
     <p className="cierre-message">Un nuevo año para crecer juntos.</p>
     <button type="button" className="gold cierre-cta" onClick={enter}>Escribir mi deseo <ArrowRight aria-hidden="true"/></button>
     <button className="wr-replay" type="button" onClick={()=>setPhase("story")}><Repeat2 aria-hidden="true"/> Revivir el resumen</button>
   </div>
 </>:<>
   <div className="cierre-carretera" aria-hidden="true"/>
   <div className="cierre-count"><p>23:59</p><strong key={remaining}>{remaining}</strong></div>
   <button type="button" className="medianoche-skip" onClick={started?greet:back}>Saltar <ArrowRight aria-hidden="true"/></button>
   <video muted preload="auto" className="medianoche-preload" aria-hidden="true" tabIndex={-1}><source media="(orientation:portrait)" src={asset(true)} type="video/mp4"/><source src={asset(false)} type="video/mp4"/></video>
 </>}
 </section>
}
