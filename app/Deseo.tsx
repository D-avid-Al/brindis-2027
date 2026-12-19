"use client";
import {useRef,useState,useEffect,type ReactNode} from "react";
import {ArrowRight,ArrowUp,LockKeyhole,Stars,RefreshCw} from "lucide-react";
import {useBrindis} from "./shared";
import {Estela} from "./Cielo";
import {createAlias} from "./Dialogs";
import type {CircleView} from "../lib/service";

function Sumarse({circle:c,solo}:{circle:CircleView,solo:()=>void}){
 const {busy,act}=useBrindis();
 const [accepted,agree]=useState(false),[alias,rename]=useState(createAlias);
 return <form className="invitation" onSubmit={event=>{
  event.preventDefault();
  if(!accepted||busy)return;
  void act({op:"join",id:c.id,alias,accept:true},"Ya estás en el círculo.")
 }}>
  <p className="overline">Sumarte a {c.title}</p>
  <label htmlFor="seudonimo">Tu alias en este círculo</label>
  <div><input autoFocus id="seudonimo" value={alias} required minLength={3} maxLength={26} autoComplete="off" onChange={e=>{rename(e.target.value);agree(false)}}/>
  <button type="button" aria-label="Elegir otro alias" onClick={()=>{rename(createAlias());agree(false)}}><RefreshCw/></button></div>
  <label className="agree"><input type="checkbox" checked={accepted} onChange={e=>agree(e.target.checked)}/><span>Acepto compartir mi alias, pasos y mensajes con el círculo. Mi deseo sigue privado.</span></label>
  <div className="duo"><button className="gold" disabled={busy||!accepted||alias.trim().length<3}>Confirmar y sumarme</button><button className="free" type="button" disabled={busy} onClick={solo}>Seguir por mi cuenta</button></div>
 </form>
}

type Editor={result:string,reset:()=>void,value:string,type:(s:string)=>void,problem:ReactNode};
export function Deseo({result,reset,value,type,problem}:Editor){
 const {data,act,busy,go}=useBrindis();
 const field=useRef<HTMLTextAreaElement>(null);
 const [joining,join]=useState(false),[saving,save]=useState(false);
 const w=data.wishes.find(w=>w.id===result);
 const topic=w?.safe&&w.topic?data.topics.find(t=>t.id===w.topic&&!t.paused):null;
 const matches=topic?data.circles.filter(c=>c.topic===topic.id&&!c.disabled):[];
 const c=matches.find(c=>c.alias)||matches[0];
 const ready=value.trim().replace(/\s+/g," ").length>=3&&!busy;
 function solo(){reset();join(false);requestAnimationFrame(()=>field.current?.focus())}
 useEffect(()=>{const a=field.current;if(a){a.style.height="auto";a.style.height=a.scrollHeight+"px"}},[value,joining]);
 async function submit(){
  if(!ready||saving)return;save(true);
  const ok=await act({op:"add",body:value});save(false);
  if(ok){type("");field.current?.blur()}
 }
 return <div className="studio">
  <div className="thought">
   <div key={result+(joining?"invite":"")} className="response" aria-live="polite" aria-atomic="true">
   {c&&joining?<Sumarse circle={c} solo={solo}/>:c&&topic?<>
    <Estela step={1}/>
    <p className="overline">Deseo guardado · Círculo afín</p>
    <h1>{c.title}</h1>
    <p className="why">Acá también quieren {topic.why}.</p>
    {c.demo&&<p className="demo-note">Ejemplo ficticio</p>}
    <div className="duo"><button className="gold" disabled={busy} onClick={()=>c.alias?go("room",c.id):join(true)}>{c.alias?"Ver mi plan":"Sumarme"}<ArrowRight aria-hidden/></button>
    <button className="free" disabled={busy} onClick={solo}>{c.alias?"Escribir otro deseo":"Seguir por mi cuenta"}</button></div>
   </>:w?<>
    <Estela step={3}/><h1>Deseo guardado</h1>
    <p className="why">{w.safe?"Por ahora no hay un círculo afín. Solo vos lo ves.":"Solo vos lo ves. Para cuidarte, evitá incluir datos sensibles."}</p>
   </>:<>
    <Estela step={4}/><h1>¿Qué deseás <em>para 2027?</em></h1>
   </>}
   </div>
   {problem}
  </div>
  {!(c&&joining)&&<form className={"pen"+(saving?" saving":"")} onSubmit={e=>{e.preventDefault();void submit()}}>
   <div className="ink">
    <Stars aria-hidden/>
    <textarea id="deseo" ref={field} aria-label="Escribí tu deseo" aria-describedby="privado" maxLength={240} rows={1} required minLength={3} value={value} readOnly={saving} autoComplete="off" placeholder="Escribí tu deseo…" onChange={e=>{if(result)reset();type(e.target.value)}} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();void submit()}}}/>
    <button type="submit" aria-label="Guardar deseo" title="Guardar deseo" disabled={!ready||saving}><ArrowUp aria-hidden/></button>
   </div>
   <p id="privado">{saving?"Guardando…":<><LockKeyhole aria-hidden/> Solo vos podés ver tus deseos</>}{value.length>199&&<span>{value.length}/240</span>}</p>
  </form>}
 </div>
}
