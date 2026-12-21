"use client";
import {useState,useRef} from "react";
import {CalendarDays,Check,Plus,RefreshCw,Lightbulb,Flag,UserRound,MessageCircle,Copy,Pencil,Trash2,UsersRound,HeartHandshake,LogOut,Hand,Send,Sparkles,LockKeyhole,PartyPopper} from "lucide-react";
import {useBrindis,Count,initials} from "./shared";
import {Orb} from "./Temas";
import type {Room,CircleView} from "../lib/service";
import {buenosAiresDay} from "../lib/time";
function StepLine({step:s,id}:{step:Room["steps"][number],id:string}){
 const {act,busy,show}=useBrindis();const allowed=s.responsible||(!s.alias&&s.mine);
 const due=s.due&&new Date(s.due+"T12:00:00Z").toLocaleDateString("es-AR",{month:"short",day:"numeric",year:"numeric",timeZone:"America/Argentina/Buenos_Aires"});
 const late=!!s.due&&s.due<buenosAiresDay()&&!s.done;
 return <li className={"progress-step"+(s.done?" done":"")}>
 <label className="check-line"><input type="checkbox" aria-label={(s.done?"Reabrir ":"Completar ")+s.body} checked={!!s.done} disabled={busy||!allowed} onChange={()=>act({op:"complete",id:s.id,circle:id,done:!s.done},s.done?"Paso reabierto.":"¡Paso cumplido!")}/><span>{s.body}</span></label>
 <div className="step-meta"><span><UserRound/>{s.responsible?"A tu cargo":s.alias||"Sin responsable"}</span>{due&&<span className={late?"late":""}><CalendarDays/>{late?"Venció el ":""}{due}</span>}
 {!s.done&&(!s.alias||s.responsible)&&<button className="link tiny" disabled={busy} onClick={()=>act({op:s.responsible?"release":"take",circle:id,id:s.id},s.responsible?"El paso queda disponible.":"Te encargás de este paso.")}>{s.responsible?"Dejar disponible":"Me encargo"}</button>}
 {!s.done&&allowed&&<button type="button" className="link tiny" disabled={busy} onClick={()=>show({kind:"editStep",step:s,circle:id})}><Pencil/>Editar paso</button>}
 {!!s.mine&&(!s.alias||!!s.responsible)&&<button className="icon" aria-label={"Quitar paso "+s.body} title="Quitar paso" onClick={()=>show({kind:"removeStep",id:s.id,circle:id})}><Trash2/></button>}</div>
 </li>
}
function Plan({room,c}:{room:Room,c:CircleView}){
 const {act,busy}=useBrindis();const [task,type]=useState(""),[date,choose]=useState(""),[me,volunteer]=useState(false);
 const field=useRef<HTMLTextAreaElement>(null);
 const total=room.steps.length,done=room.steps.filter(s=>s.done).length;
 return <section className="panel plan">
 <div className="section-heading"><h2>Nuestro plan</h2>{total>0&&<span className="amount">{done} de {total} {total===1?"paso":"pasos"}</span>}</div>
 {total>0?<><progress className="track" value={done} max={total} aria-label="Pasos completados"/>{total===done&&<div className="celebrate"><PartyPopper/>¡Lo lograron! ¿Qué les gustaría hacer ahora?</div>}
 <ul className="step-list">{room.steps.map(s=><StepLine key={s.id} step={s} id={c.id}/>)}</ul></>:<><p className="sub">Elijan algo que puedan hacer esta semana.</p>
 <button className="suggest" disabled={busy||!!task.trim()} onClick={()=>{type(c.suggest);field.current?.focus()}}><Lightbulb/><span><strong>Usar esta idea</strong>{c.suggest}</span><Plus/></button></>}
 <form className="stack" onSubmit={async e=>{e.preventDefault();if(await act({op:"step",body:task,volunteer:me,due:date,circle:c.id},"Paso compartido con tu círculo.")){type("");choose("");volunteer(false)}}}>
 <label>{total?"Otro paso":"Primer paso"}<textarea rows={2} readOnly={busy} ref={field} value={task} required minLength={3} maxLength={160} placeholder="Por ejemplo, elegir un horario para vernos" onChange={e=>type(e.target.value)}/></label>
 <div className="plan-options"><label>Fecha <span className="muted">(opcional)</span><input type="date" value={date} min={buenosAiresDay()} onChange={e=>choose(e.target.value)}/></label>
 <label className="check-line"><input type="checkbox" checked={me} onChange={e=>volunteer(e.target.checked)}/>Me encargo</label></div>
 <div className="actions"><span className="private"><UsersRound/>Visible para el círculo</span><button className="primary" disabled={busy||task.trim().length<3}><Plus/>Agregar paso</button></div>
 </form></section>
}
function Conversation({room,c}:{room:Room,c:CircleView}){
 const {act,busy,show}=useBrindis();const [text,note]=useState("");
 const notes=useRef<HTMLDivElement>(null);
 return <section className="panel conversation"><div className="section-heading"><h2>Coordinemos</h2><MessageCircle/></div>
 <p className="sub">Propongan un horario o cuenten cómo van. Eviten datos de contacto.</p>
 <div className="notes" ref={notes} role="log" aria-label="Conversación del círculo" tabIndex={room.notes.length>0?0:-1}>
 {room.notes.length?room.notes.map(n=><article key={n.id} className={"note"+(n.mine?" my-note":"")}><div><strong>{n.alias}{n.mine?" · vos":""}</strong><time dateTime={new Date(n.created).toISOString()}>{new Date(n.created).toLocaleDateString("es-AR",{day:"numeric",month:"short",timeZone:"America/Argentina/Buenos_Aires"})}</time>
 {!!n.mine&&<button type="button" className="icon" onClick={()=>show({kind:"deleteNote",id:n.id,circle:c.id})} aria-label="Eliminar mensaje" title="Eliminar mensaje"><Trash2/></button>}</div>
 <p>{n.body}</p></article>):<button className="link tiny" disabled={busy||!!text.trim()} onClick={()=>{note("¿Les va el jueves a las 11, hora de Buenos Aires?"); document.getElementById("nota")?.focus()}}>Sugerir un horario</button>}</div>
 <form onSubmit={async e=>{e.preventDefault();if(await act({op:"note",body:text,circle:c.id},"Mensaje compartido en el círculo.")){note("");requestAnimationFrame(()=>{notes.current?.scrollTo(0,notes.current.scrollHeight)})}}}>
 <label className="sr-only" htmlFor="nota">Mensaje para el círculo</label>
 <textarea id="nota" readOnly={busy} maxLength={260} placeholder="Escribí un mensaje…" value={text} rows={2} onChange={e=>note(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.nativeEvent.isComposing&&text.trim()&&!busy){e.preventDefault();e.currentTarget.form?.requestSubmit()}}}/>
 <button className="soft wide" disabled={busy||!text.trim()}><MessageCircle/>Compartir en el círculo</button></form>
 </section>
}
export function CircleRoom(){
 const {data,room,refresh,busy,go,show}=useBrindis();
 const c=data.circles.find(x=>x.id===room?.id);
 if(!room||!c?.alias)return <button className="link" onClick={()=>go("browse")}>Volver a círculos</button>;
 return <section className="view detail" key={c.id}>
 <div className="section-heading"><button className="link" onClick={()=>go("browse")}><UsersRound/> Todos los círculos</button>
 <button className="outline" disabled={busy} onClick={refresh}><RefreshCw/>Actualizar</button></div>
 <div className="room-hero"><Orb id={c.topic}/><div><h1>{c.title}</h1><p>{c.goal}</p>
 <div className="meta"><span><UsersRound/><Count n={c.count} word="integrante"/></span>{c.demo&&<span className="sample">Ejemplo ficticio</span>}{c.disabled&&<span>Ingresos en pausa</span>}</div></div></div>
 {c.tip&&<p className="notice"><Lightbulb/><span><strong>Una idea de facilitación</strong> · {c.tip}</span></p>}
 <div className="room-grid">
 <div><Plan c={c} room={room}/><div className="notice"><HeartHandshake/>Cada persona puede ofrecerse para un paso disponible. Si alguien se hace cargo, solo esa persona puede marcarlo como hecho.</div></div>
 <aside><Conversation room={room} c={c}/><section className="panel members"><h3>Quiénes participan</h3>
 {room.members.map(m=><div className="member" key={m.alias}><span className="avatar">{initials(m.alias)}</span>{m.alias}{m.you?" · vos":""}</div>)}
 </section></aside>
 </div>
 <div className="room-bottom"><button className="link" onClick={()=>show({kind:"slack",c})}><Copy/>Preparar invitación</button><button className="link leave" onClick={()=>show({kind:"leave",c})}><LogOut/>Salir del círculo</button></div>
 </section>
}
