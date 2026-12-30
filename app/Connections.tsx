"use client";
import {useEffect,useId,useMemo,useRef,useState} from "react";
import {Copy,UsersRound,ExternalLink,MessageCircle,Check,Clock3,BookOpen,X} from "lucide-react";
import {chatSpaceUrl,connectionContacts,googleChatUrl,type ConnectionView} from "../lib/connections";
import {useBrindis} from "./shared";
import {Guia,type GuideStep} from "./GuiaBrindis";

const seenInMemory=new Set<string>();
function groupGuideKey(){return "brindis:group-guide:v1"+(typeof window!=="undefined"&&window.location.pathname==="/demo"?":demo":"")}
function seenGroupGuide(){
  const key=groupGuideKey();
  if(seenInMemory.has(key))return true;
  try{return localStorage.getItem(key)==="done"}catch{return false}
}
function rememberGroupGuide(){
  const key=groupGuideKey();seenInMemory.add(key);
  try{localStorage.setItem(key,"done")}catch{}
}

export function ChatSetupTutorial({name,finish}:{name:string;finish:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null);
  const title=useId();
  useEffect(()=>{
    const element=dialog.current;
    if(!element)return;
    const opener=document.activeElement;
    element.showModal();
    return ()=>{element.close();if(opener instanceof HTMLElement&&opener.isConnected)opener.focus({preventScroll:true})};
  },[]);
  return <dialog className="chat-tutorial" ref={dialog} aria-labelledby={title} onCancel={event=>{event.preventDefault();finish()}}>
    <div className="dialog-inner chat-tutorial-inner">
      <button type="button" className="icon close" onClick={finish} aria-label="Cerrar tutorial"><X aria-hidden/></button>
      <h2 id={title}>Creá el chat del grupo</h2>
      <p>Usá tu cuenta laboral de TELUS Digital para que tus compañeros puedan sumarse con el enlace.</p>
      <ol className="chat-tutorial-steps">
        <li><span aria-hidden>1</span><div><strong>Creá un espacio</strong><p>En Google Chat, elegí <b>Create a space</b>. Poné el nombre del tema: {name}.</p><div className="chat-tutorial-control">Create a space <span>+</span></div></div></li>
        <li><span aria-hidden>2</span><div><strong>Elegí Collaboration</strong><p>Seleccioná esta opción para que todos puedan conversar.</p><div className="chat-tutorial-control"><span className="chat-tutorial-radio" aria-hidden/> Collaboration</div></div></li>
        <li><span aria-hidden>3</span><div><strong>Configurá el acceso</strong><p>En Access settings, cambiá Private por <b>TELUS Digital</b>. No habilites integrantes externos si es para el equipo.</p><div className="chat-tutorial-control access"><span>Access settings</span><b>TELUS Digital ▾</b></div></div></li>
        <li><span aria-hidden>4</span><div><strong>Copiá y pegá el enlace</strong><p>Creá el espacio, copiá su enlace desde el nombre del chat y volvé acá para guardarlo.</p></div></li>
      </ol>
      <p className="chat-tutorial-note">El acceso TELUS depende de los permisos de tu organización y puede permitir que otros empleados encuentren el espacio. Con Gmail personal o acceso Private, hay que invitar a cada integrante.</p>
      <div className="chat-tutorial-actions"><button type="button" className="link" onClick={finish}>Cerrar</button><a href={googleChatUrl} target="_blank" rel="noopener noreferrer" className="primary" onClick={finish}>Abrir Google Chat <ExternalLink aria-hidden/></a></div>
    </div>
  </dialog>;
}

export function ConnectionCard({topic,name,existing,compact=false}:{topic:string;name:string;existing?:ConnectionView;compact?:boolean}){
  const {data,act,busy}=useBrindis();
  const group=existing??data.connections?.find(g=>g.topic===topic);
  const [copied,setCopied]=useState("");
  const [manualUrl,setManualUrl]=useState("");
  const [manualGuideOpen,setManualGuideOpen]=useState(false);
  const inputId=useId();
  const [guideOpen,setGuideOpen]=useState(()=>!compact&&!seenGroupGuide());
  const showGuide=!compact&&guideOpen&&(!group||group.active);
  useEffect(()=>{if(showGuide)rememberGroupGuide()},[showGuide]);
  const contacts=group?connectionContacts(group):[];
  async function copy(text:string){
    if(!text)return;
    try{await navigator.clipboard.writeText(text);setCopied(text)}catch{setCopied("")}
  }
  const hasGroup=!!group, hasChat=!!group?.chatUrl;
  const guideSteps=useMemo<GuideStep[]>(()=>hasChat?[
    {target:"group-ready",title:"Entrá al chat del grupo",body:"Abrí Google Chat para coordinar con tus compañeros. Si aún no tenés acceso, pedile una invitación a un integrante."}
  ]:[
    {target:hasGroup?"group-heading":"group-join",title:hasGroup?"Ya sos parte del grupo":"Sumate a la idea",body:hasGroup?"Ya estás anotado en este tema.":"Tocá Unirme al grupo para conectar con personas que comparten esta idea."},
    {target:hasGroup?"group-status":"group-heading",title:"Creación automática",body:"Si el organizador está activo, crea el espacio e invita a quienes se anotaron. El enlace aparece en esta tarjeta."},
    {target:hasGroup?"group-manual":"group-join",title:"Crealo manualmente",body:"Si todavía no hay enlace, después de sumarte abrí Crear chat manualmente. Usá el tutorial para crearlo con tu cuenta laboral de TELUS Digital y pegar el enlace acá."}
  ],[hasGroup,hasChat]);
  return <section className={"topic-connect"+(compact?" topic-connect-compact":"")} aria-label={"Conexión: "+name}>
    <div className="topic-connect-heading" data-guide={!compact?"group-heading":undefined}><UsersRound aria-hidden/><h2>{compact?name:"Conectá con otras personas"}</h2>{group&&<span>{group.count} {group.count===1?"persona":"personas"}</span>}</div>
    {!compact&&(!group||group.active)&&<button type="button" className="topic-connect-secondary" onClick={()=>setGuideOpen(true)}>Ver guía del grupo</button>}
    {!group?<><p>Al sumarte, tu interés cuenta una vez en el mural y compartís tu correo con los integrantes y la cuenta personal del organizador para Google Chat.</p>
      <button className="topic-connect-primary" data-guide={!compact?"group-join":undefined} disabled={busy} onClick={()=>void act({op:"connect",topic,accept:true,scope:"personal-organizer-and-mural"},"Te sumaste al grupo y al mural.")}>Unirme al grupo <MessageCircle aria-hidden/></button>
    </>:<>
      {!group.active?<p>Este tema está en pausa.</p>:group.chatUrl?
        <div className="topic-connect-links" data-guide={!compact?"group-ready":undefined}>{group.simulation?<button className="topic-connect-primary" disabled>Ir al chat del grupo (demo)</button>:<a className="topic-connect-primary" href={group.chatUrl} target="_blank" rel="noopener noreferrer">Ir al chat del grupo <ExternalLink aria-hidden/></a>}</div>:
        <div className="topic-connect-pending" role="status" data-guide={!compact?"group-status":undefined}>
          <Clock3 aria-hidden/>
          <div><strong>Chat pendiente</strong><p>El enlace aparecerá acá cuando se cree el chat.</p></div>
          {group.simulation&&group.count>=1&&<button type="button" className="topic-connect-secondary" disabled={busy} onClick={()=>void act({op:"linkChat",topic,url:"https://chat.google.com/room/DEMO2027SPACE"},"Espacio de ejemplo listo.")}>Simular chat listo</button>}
        </div>}
      {group.active&&!group.personalOrganizerAccepted&&!group.simulation&&<div className="topic-connect-consent"><p>El organizador usa una cuenta personal. Autorizá compartir tu correo con esa cuenta para recibir la invitación.</p><button type="button" className="topic-connect-primary" disabled={busy} onClick={()=>void act({op:"connect",topic,accept:true,scope:"personal-organizer"},"Invitación habilitada.")}>Autorizar invitación</button></div>}
      {group.active&&!group.muralInterestAccepted&&!data.wishes.some(w=>w.sharedTopic===topic)&&<div className="topic-connect-consent"><p>Sumá también tu interés a este tema del mural.</p><button type="button" className="topic-connect-primary" disabled={busy} onClick={()=>void act({op:"connect",topic,accept:true,scope:"personal-organizer-and-mural"},"Sumaste tu interés al mural.")}>Sumar al mural</button></div>}
      {group.active&&!group.chatUrl&&group.canEditLink&&<details className="topic-connect-people">
        <summary data-guide={!compact?"group-manual":undefined}>Crear chat manualmente</summary>
        <p>Creá un espacio con tu cuenta laboral y pegá su enlace.</p>
        <div className="topic-connect-links"><button type="button" className="topic-connect-secondary" onClick={()=>setManualGuideOpen(true)}><BookOpen aria-hidden/> Ver tutorial</button><a className="topic-connect-primary" href={googleChatUrl} target="_blank" rel="noopener noreferrer">Abrir Google Chat <ExternalLink aria-hidden/></a></div>
        <form className="topic-connect-link-form" onSubmit={async e=>{e.preventDefault();const url=chatSpaceUrl(manualUrl);if(url&&await act({op:"linkChat",topic,url},"Chat listo para el grupo."))setManualUrl("")}}>
          <label htmlFor={inputId}>Enlace del espacio</label>
          <div><input id={inputId} type="url" placeholder="https://chat.google.com/room/..." value={manualUrl} onChange={e=>setManualUrl(e.target.value)} required/><button className="topic-connect-primary" type="submit" disabled={busy||!chatSpaceUrl(manualUrl)}>Guardar enlace</button></div>
          {manualUrl.trim()&&!chatSpaceUrl(manualUrl)&&<p role="status">Usá el enlace de un espacio de Google Chat.</p>}
        </form>
      </details>}
      {(compact||!group.chatUrl)&&contacts.length>0&&group.active&&<details className="topic-connect-people"><summary>Integrantes ({contacts.length})</summary><ul>{contacts.map(email=><li key={email}><span>{email}</span><button type="button" className="topic-connect-copy" onClick={()=>void copy(email)} aria-label={"Copiar "+email}>{copied===email?<Check aria-hidden/>:<Copy aria-hidden/>}</button></li>)}</ul></details>}
      {compact&&<button className="topic-connect-secondary" disabled={busy} onClick={()=>void act({op:"disconnect",topic},"Saliste del grupo. Tu correo ya no se comparte.")}>Salir del grupo</button>}
    </>}
    {manualGuideOpen&&<ChatSetupTutorial name={name} finish={()=>setManualGuideOpen(false)}/>}
    {showGuide&&<Guia key={topic+(group?.chatUrl?":ready":":pending")} finish={()=>setGuideOpen(false)} steps={guideSteps}/>}
  </section>;
}
