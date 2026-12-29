"use client";
import { useEffect, useMemo, useState } from "react";
import { Context } from "../shared";
import { Mural } from "../Temas";
import type { State } from "../../lib/service";
import "./mock.css";
export type MockWish={id:string;participant:string;topic:string;label:string;body:string;day:number};
const checkpoints=[1,3,7,14];
export function DemoMural({rows}:{rows:MockWish[]}){
  const [day,setDay]=useState(14);
  const [selected,setSelected]=useState<string|null>(null);
  const [playing,setPlaying]=useState(false);
  const sorted=useMemo(()=>rows.filter(r=>r.day<=day),[rows,day]);
  const totals=useMemo(()=>{
    const groups=new Map<string,{name:string;people:Set<string>}>();
    for(const row of sorted){
      const entry=groups.get(row.topic)??{name:row.label,people:new Set<string>()};
      entry.people.add(row.participant);groups.set(row.topic,entry);
    }
    return Array.from(groups,([id,{name,people}])=>({id,name,count:people.size})).sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name,"es"));
  },[sorted]);
  const state:State={facilitator:false,canAutoCreateChat:false,wishes:[],circles:[],topics:[],totals,connections:[]};
  const target=totals.find(t=>t.id===selected);
  const examples=sorted.filter(w=>w.topic===selected).slice(-4);
  const people=new Set(sorted.map(w=>w.participant)).size;
  useEffect(()=>{
    if(!playing)return;
    const interval=window.setInterval(()=>setDay(d=>Math.min(d+1,14)),850);
    return ()=>window.clearInterval(interval);
  },[playing]);
  useEffect(()=>{if(day===14&&playing)setPlaying(false)},[day,playing]);
  return <main className="mock-page">
    <header className="mock-header"><a href="/" className="mock-brand">2027 <span>·</span> TELUS Digital</a><span className="mock-badge">Simulación · datos ficticios</span></header>
    <section className="mock-intro"><p className="mock-team">AI Engineering · Buenos Aires</p><h1>Así crecen nuestros deseos.</h1><p>Una proyección de cómo el equipo podría compartir metas, encontrar afinidades y construir su mural durante dos semanas.</p></section>
    <section className="mock-control" aria-label="Evolución simulada">
      <div className="mock-kpi"><strong>{people}</strong><span>personas simuladas</span></div>
      <div className="mock-kpi"><strong>{totals.length}</strong><span>temas detectados</span></div>
      <div className="mock-timeline"><div className="mock-timeline-title"><strong>Día {day} de 14</strong><button onClick={()=>{setDay(1);setPlaying(true);setSelected(null)}}>▶ Reproducir evolución</button></div><input aria-label="Día de la simulación" type="range" min={1} max={14} value={day} onChange={e=>{setPlaying(false);setDay(Number(e.target.value));setSelected(null)}} /><div className="mock-days">{checkpoints.map(d=><button key={d} aria-pressed={d===day} onClick={()=>{setPlaying(false);setDay(d);setSelected(null)}}>Día {d}</button>)}</div></div>
    </section>
    <Context.Provider value={{data:state,room:null,busy:false,act:async()=>false,go:()=>{},show:()=>{},say:()=>{},refresh:()=>{setDay(14);setPlaying(false);setSelected(null)}}}>
      <Mural hidden={false} choose={setSelected}/>
    </Context.Provider>
    {target&&<section className="mock-detail" aria-live="polite"><div className="mock-detail-head"><div><span>{target.count} personas simuladas</span><h2>{target.name}</h2></div><button onClick={()=>setSelected(null)} aria-label="Cerrar ejemplos">✕</button></div><p>Ejemplos ficticios de deseos agrupados en este tema.</p><ul>{examples.map(w=><li key={w.id}>“{w.body}”</li>)}</ul></section>}
    <footer>Estos datos no representan empleados ni resultados reales de TELUS Digital. No modifican el mural de producción.</footer>
  </main>
}
