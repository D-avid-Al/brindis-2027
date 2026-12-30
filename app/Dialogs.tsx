"use client";
import {useEffect,useRef,useState} from "react";
import {X,LockKeyhole,UsersRound,Sparkles,Copy,RefreshCw,Plus,PartyPopper,HandHeart} from "lucide-react";
import {useBrindis,Count,TopicArt,type Modal} from "./shared";
import {catalog} from "../lib/afinidad";
import type {CircleView} from "../lib/service";
export function createAlias(){
 const names=["Luna","Sauce","Girasol","Brisa","Lucero","Cometa","Colibrí","Mandarina","Nube","Trébol"];
 const n=crypto.getRandomValues(new Uint16Array(2));return names[n[0]%names.length]+" "+(10+n[1]%90)
}
function Consent({circle,topic}:{circle?:CircleView,topic?:string}){
 const {data,busy,act,show}=useBrindis();
 const [alias,rename]=useState(createAlias),[accepted,agree]=useState(false);
 const [title,name]=useState(""),[goal,change]=useState(""),[theme,pick]=useState(topic||"new");
 const t=data.topics.find(t=>t.id===(circle?.topic||theme));
 const existing=!!circle;
 const eligible=accepted&&alias.trim().length>=3&&(existing||title.trim().length>=3&&goal.trim().length>=8);
 return <form className="stack" onSubmit={e=>{e.preventDefault();if(!eligible)return;void act(existing?{op:"join",id:circle.id,alias,accept:accepted}:{op:"create",title,goal,topic:theme,alias,accept:accepted},existing?"Ya estás en el círculo.":"Tu círculo está listo.")}}>
 {circle?<><div className="circle-heading"><TopicArt topic={circle.topic}/><div><h2 id="dialog-title">{circle.title}</h2><div className="meta"><span><UsersRound/><Count n={circle.count} word="integrante"/></span>{circle.demo&&<span className="sample">Ejemplo ficticio</span>}</div></div></div>
 <p className="goal">{circle.goal}</p>
 {data.wishes.some(w=>w.topic===circle.topic)&&t&&<div className="notice affinity"><Sparkles/> <span>Hay afinidad porque en tu lista y en este círculo aparece la idea de {t.why}.</span></div>}
 <div className="preview-step"><strong>Una idea para empezar</strong><p>{circle.suggest}.</p></div></>:
 <><h2 id="dialog-title">Creá un círculo</h2><p>Elegí una propuesta para compartir. Nadie se suma automáticamente.</p>
 <label>Tema<select value={theme} onChange={e=>{pick(e.target.value);agree(false)}}><option value="new">Un tema nuevo</option>{data.topics.filter(t=>!t.paused&&!t.id.startsWith("custom-")&&!t.id.startsWith("private-")).map(t=><option value={t.id} key={t.id}>{t.name}</option>)}</select></label>
 <label>Nombre del círculo<input required minLength={3} maxLength={52} value={title} placeholder="Ej. Origami de los viernes" onChange={e=>{name(e.target.value);agree(false)}}/></label>
 <label>Objetivo compartido<textarea rows={2} required minLength={8} maxLength={160} value={goal} placeholder="¿Qué quieren lograr juntos?" onChange={e=>{change(e.target.value);agree(false)}}/></label>
 <p className="muted tiny">El nombre, el tema y el objetivo serán visibles para quienes tengan acceso al sitio. Evitá datos sensibles y de contacto.</p></>}
 <div><label htmlFor="alias">Tu alias en este círculo</label>
 <div className="inline"><input id="alias" autoComplete="off" value={alias} required minLength={3} maxLength={26} onChange={e=>{rename(e.target.value);agree(false)}}/><button type="button" className="outline" onClick={()=>{rename(createAlias());agree(false)}}><RefreshCw/>Otro</button></div></div>
 <label className="check-line consent"><input type="checkbox" checked={accepted} onChange={e=>agree(e.target.checked)}/><span>{existing?"Acepto compartir mi alias, mis pasos y mis mensajes con quienes se sumen a este círculo.":"Acepto publicar la propuesta en este sitio y compartir mi alias, pasos y mensajes con el círculo."}</span></label>
 <div className="private"><LockKeyhole/>Tu deseo y tus datos de contacto quedan fuera del círculo.</div>
 <div className="actions"><button type="button" className="link" onClick={()=>show(null)}>Volver</button><button className="primary" disabled={!eligible||busy}>{existing?<UsersRound/>:<Plus/>}{existing?"Confirmar y sumarme":"Crear círculo"}</button></div>
 </form>
}
function Slack({c}:{c:CircleView}){
 const {show}=useBrindis();const [status,setStatus]=useState("");
 const draft = c.demo
   ? "Ejemplo ficticio de Brindis 2027: ¿quién se prende a «"+c.title+"»? "+c.goal+" Si te interesa, contá qué horario te queda cómodo."
   : "¡Hola! ¿Quién se prende al círculo «"+c.title+"» en Brindis 2027? "+c.goal+" Si te interesa, buscá el círculo por su nombre en Brindis. Sumarse es voluntario y requiere acceso al sitio.";
 return <div className="stack"><h2 id="dialog-title">Prepará una invitación</h2><p>{c.demo?"Este círculo es ficticio. El texto es solo un ejemplo.":"El borrador solo incluye el nombre y el objetivo que el círculo ya comparte."} Podés copiarlo para Slack u otro chat. Brindis no lo envía ni cambia quién puede entrar.</p>
 <textarea readOnly rows={7} aria-label="Borrador de invitación" value={draft} onFocus={e=>e.target.select()}/>
 <p role="status">{status}</p>
 <div className="actions"><button className="link" onClick={()=>show(null)}>Listo</button>
 <button className="primary" onClick={async()=>{try{await navigator.clipboard.writeText(draft);setStatus("Borrador copiado. No se envió nada.")}catch{setStatus("Seleccioná el texto y usá Copiar en tu dispositivo.")}}}><Copy/>Copiar borrador</button></div></div>
}
function About(){
 const {show}=useBrindis();return <div className="stack about">
 <div className="kicker"><PartyPopper/>Prototipo privado</div>
 <h2 id="dialog-title">Un brindis con un primer paso</h2>
 <div><h3><LockKeyhole/>Tu lista</h3><p>Tus deseos se guardan asociados a tu cuenta. Solo vos los ves en la app; los administradores técnicos de la base podrían acceder a ellos. Evitá datos personales o sensibles.</p></div>
 <div><h3><Sparkles/>Cómo se agrupan</h3><p>Un sistema de reglas reconoce expresiones de {catalog.length} temas. Al guardar y sumar un deseo al mural, autorizás revisar su texto por IA de Cloudflare cuando está disponible, o en la revisión de respaldo, sin tu nombre ni correo, para mejorar la categoría o crear una nueva. Si lo guardás en privado, no se revisa. Podés corregir el tema o dejar el deseo sin clasificar.</p></div>
 <div><h3><UsersRound/>Conexiones voluntarias</h3><p>Al unirte, tu correo verificado se comparte con los integrantes y con la cuenta personal del organizador para invitarte a Google Chat. Pueden no pertenecer a TELUS. Podés salir desde Mis deseos; los accesos y mensajes de Google Chat se gestionan fuera de esta app.</p></div>
 <div><h3><UsersRound/>El mural del equipo</h3><p>Si dejás habilitado el aporte automático al guardar, se suma únicamente un tema reconocido y no sensible. Sumarte a un grupo también suma tu interés al mural. Se cuenta una vez por persona y tema, nunca se publica tu nombre ni la frase. Los temas más elegidos aparecen primero.</p></div>
 <div><h3><HandHeart/>Vos tenés el control</h3><p>Podés desactivar el aporte antes de guardar o retirarlo desde Mis deseos. Al cambiar un deseo o borrarlo, se retira su aporte anterior.</p></div>
 <p className="tiny muted">Prototipo solo para evaluación privada. Sin conexión a Slack ni a directorios de TELUS Digital.</p><button className="primary" onClick={()=>show(null)}>Entendido</button></div>
}
function EditStep({d}:{d:Extract<Modal,{kind:"editStep"}>}){
 const {act,busy,show}=useBrindis();
 const [body,type]=useState(d.step.body),[due,choose]=useState(d.step.due??"");
 const changed=body.trim()!==d.step.body||due!==(d.step.due??"");
 return <form className="stack" onSubmit={e=>{e.preventDefault();if(changed&&!busy)void act({op:"editStep",id:d.step.id,circle:d.circle,body,due},"Paso actualizado.")}}>
 <h2 id="dialog-title">Editá el paso</h2>
 <label>Paso<textarea rows={3} minLength={3} maxLength={160} required value={body} onChange={e=>type(e.target.value)}/></label>
 <label>Fecha <span className="muted">(opcional)</span><input type="date" value={due} onChange={e=>choose(e.target.value)}/></label>
 <p className="private"><UsersRound/>El cambio es visible para el círculo.</p>
 <div className="actions"><button type="button" className="link" disabled={busy} onClick={()=>show(null)}>Cancelar</button><button className="primary" disabled={busy||!changed||body.trim().length<3}>Guardar cambios</button></div>
 </form>
}
function Content({d,onLogout}:{d:Modal;onLogout:()=>Promise<void>}){
 const {data,show,busy,act}=useBrindis();const w="wish" in d?d.wish:null;
 const initialTopic=w?.manual ? w.topic||"none" : "auto";
 const [body,type]=useState(w?.body||""),[topic,pick]=useState(initialTopic);
 const normalized=body.trim().replace(/\s+/g," ");
 if(d.kind==="logout")return <div className="stack"><h2 id="dialog-title">¿Cerrar sesión?</h2><p>Tus deseos seguirán guardados.</p><div className="actions"><button type="button" className="link" disabled={busy} onClick={()=>show(null)}>Cancelar</button><button type="button" className="primary" disabled={busy} onClick={()=>void onLogout()}>{busy?"Cerrando sesión...":"Cerrar sesión"}</button></div></div>;
 if(d.kind==="help")return <About/>;
 if(d.kind==="join")return <Consent circle={d.c}/>;
 if(d.kind==="create")return <Consent topic={d.topic}/>;
 if(d.kind==="slack")return <Slack c={d.c}/>;
 if(d.kind==="editStep")return <EditStep d={d}/>;
 if(d.kind==="edit")return <form className="stack" onSubmit={e=>{e.preventDefault();void act({op:"edit",id:d.wish.id,body},"Deseo actualizado.")}}><h2 id="dialog-title">Editá tu deseo</h2>
 <label>Tu deseo<textarea rows={4} autoComplete="off" readOnly={busy} maxLength={240} minLength={3} required value={body} onChange={e=>type(e.target.value)}/></label><p className="private"><LockKeyhole/>{d.wish.sharedTopic?"Al editar se retira el aporte de este deseo. El nuevo texto queda privado.":"Sigue privado. Vamos a revisar la afinidad con el nuevo texto."}</p>
 <div className="actions"><button type="button" className="link" onClick={()=>show(null)}>Cancelar</button><button className="primary" disabled={busy||normalized.length<3||normalized===d.wish.body}>Guardar cambios</button></div></form>;
 if(d.kind==="tag")return <form className="stack" onSubmit={e=>{e.preventDefault();void act({op:"setTopic",id:d.wish.id,topic},"Tema actualizado.")}}><h2 id="dialog-title">Elegí un tema</h2>
 <p>“{d.wish.body}”</p>
  <label>Tema privado<select value={topic} onChange={e=>pick(e.target.value)}><option value="none">Guardar en privado, sin tema</option><option value="auto">Usar sugerencia automática</option>{data.topics.filter(t=>!t.paused&&!t.id.startsWith("private-")).sort((a,b)=>a.name.localeCompare(b.name,"es")).map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
 <div className="private"><LockKeyhole/>{d.wish.sharedTopic?"Al cambiar de tema, se retira el aporte anterior.":"Elegir un tema no lo publica por sí solo."}</div>
 <div className="actions"><button type="button" className="link" onClick={()=>show(null)}>Cancelar</button><button className="primary" disabled={busy||initialTopic===topic}>Guardar tema</button></div></form>;
 const leave=d.kind==="leave";const wish=d.kind==="remove";
 const action=leave?{op:"leave",circle:d.c.id}:wish?{op:"delete",id:d.wish.id}:"circle" in d?{op:d.kind,id:d.id,circle:d.circle}:{};
 return <div className="stack"><h2 id="dialog-title">{leave?"¿Salir de "+d.c.title+"?":wish?"¿Eliminar este deseo?":d.kind==="removeStep"?"¿Quitar este paso?":"¿Borrar el mensaje?"}</h2>
 {wish&&<p>“{d.wish.body}”</p>}
 <p>{leave?"Se borran tus mensajes y tu alias. Los pasos quedan sin tu nombre. Si sos la última persona, se borra el plan y, si lo creaste, también el círculo. Tu lista sigue intacta.":wish?"Se elimina de tu lista. Si es tu último deseo del tema, también salís de su conexión en la app.":"Se eliminará para quienes participan en el círculo. Esta acción no se puede deshacer."}</p>
 <div className="actions"><button className="link" onClick={()=>show(null)}>Cancelar</button><button className="primary destructive" disabled={busy} onClick={()=>act(action,leave?"Saliste del círculo.":"Se eliminó correctamente.")}>{leave?"Salir del círculo":wish?"Eliminar deseo":"Eliminar"}</button></div></div>
}
export function Dialogs({d,error,onLogout}:{d:Modal,error:string,onLogout:()=>Promise<void>}){
 const {busy,show}=useBrindis();const ref=useRef<HTMLDialogElement>(null);
 useEffect(()=>{const el=ref.current;if(!el)return;el.showModal();return()=>el.close()},[]);
 useEffect(()=>{if(error)ref.current?.querySelector('[role="alert"]')?.scrollIntoView({block:"nearest"})},[error]);
 return <dialog ref={ref} aria-labelledby="dialog-title" onCancel={e=>{e.preventDefault();if(!busy)show(null)}} onClick={e=>{if(e.currentTarget===e.target&&!busy){const rect=e.currentTarget.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)show(null)}}}>
 <div className="dialog-inner" onChangeCapture={()=>{if(error&&!busy)show(d)}}><button className="icon close" onClick={()=>show(null)} aria-label="Cerrar" disabled={busy}><X/></button><Content d={d} onLogout={onLogout}/>
 {error&&<p role="alert" className="notice danger">{error}</p>}</div></dialog>
}
