"use client";

import {useEffect,useState} from "react";
import {countdown,midnight,type ClockSnapshot} from "../lib/time";

export function useReloj() {
 const [state, set] = useState<{value:number[]|null;started:boolean;unavailable:boolean}>({value:null,started:false,unavailable:false});
 useEffect(()=>{
  let alive=true, controller:AbortController|undefined, timer:ReturnType<typeof setTimeout>|undefined;
  let anchor:{server:number;mono:number}|undefined;
  let started=false, due=0, unavailable=false;
  const paint=()=>{
   if(!alive)return;
   const now=anchor?Math.min(midnight,anchor.server+Math.max(0,performance.now()-anchor.mono)):null;
   set({value:now===null?null:countdown(now),started,unavailable});
  };
  async function sync(){
   if(!alive||started)return;
   controller?.abort();
   const call=new AbortController();controller=call;
   const timeout=setTimeout(()=>call.abort(),5000);
   try{
    const response=await fetch("/api/reloj",{cache:"no-store",signal:call.signal});
    if(!response.ok)throw new Error("Reloj no disponible");
    const stamp=await response.json() as ClockSnapshot;
    if(!Number.isFinite(stamp.now)||typeof stamp.started!=="boolean"||stamp.started!==(stamp.now>=midnight))throw new Error("Marca de tiempo inválida");
    if(!alive||controller!==call||call.signal.aborted)return;
    const mono=performance.now();
    anchor={server:stamp.now,mono};
    started=stamp.started;
    unavailable=false;
    const remaining=midnight-stamp.now;
    due=mono+(remaining>45_000?30_000:remaining>1000?Math.min(2000,remaining):1000);
   }catch{
    if(!alive||controller!==call)return;
    unavailable=true;
    due=performance.now()+3000;
   }finally{
    clearTimeout(timeout);
    if(alive&&controller===call){controller=undefined;paint()}
   }
  }
  const tick=()=>{
   if(!alive)return;
   paint();
   if(!document.hidden&&!started&&!controller&&performance.now()>=due)void sync();
   if(!started)timer=setTimeout(tick,250);
  };
  const refresh=()=>{if(!document.hidden&&!started&&!controller)void sync()};
  tick();
  document.addEventListener("visibilitychange",refresh);
  return()=>{alive=false;clearTimeout(timer);controller?.abort();document.removeEventListener("visibilitychange",refresh)};
 },[]);
 return state;
}
