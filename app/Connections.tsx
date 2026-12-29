"use client";
import {useState} from "react";
import {Copy,UsersRound,ExternalLink,MessageCircle,Check} from "lucide-react";
import {connectionContacts,googleChatUrl,type ConnectionView} from "../lib/connections";
import {useBrindis} from "./shared";

export function ConnectionCard({topic,name,existing,compact=false}:{topic:string;name:string;existing?:ConnectionView;compact?:boolean}){
  const {data,act,busy,refresh}=useBrindis();
  const group=existing??data.connections?.find(g=>g.topic===topic);
  const [consent,setConsent]=useState(false);
  const [copied,setCopied]=useState("");
  const [preview,setPreview]=useState(false);
  const contacts=group?connectionContacts(group):[];
  async function copy(text:string){
    try{await navigator.clipboard.writeText(text);setCopied(text);}catch{setCopied("");}
  }
  return <section className={"topic-connect"+(compact?" topic-connect-compact":"")} aria-label={"Conexión: "+name}>
    <div className="topic-connect-heading"><UsersRound aria-hidden/><h2>{compact?name:"Conectá con otras personas"}</h2>{group&&<span>{group.count} de 6</span>}</div>
    {!group?<>{!consent?<><p>Encontrá personas con el mismo interés.</p><button className="topic-connect-primary" disabled={busy} onClick={()=>setConsent(true)}>Me interesa conectar <MessageCircle aria-hidden/></button></>:
      <div className="topic-connect-consent"><p><strong>Compartir tu correo</strong><br/>Tu correo verificado se comparte con hasta otras 5 personas del grupo para contactarte por Google Chat.</p>
        <button className="topic-connect-primary" disabled={busy} onClick={async()=>{if(await act({op:"connect",topic,accept:true},"Te sumaste al grupo."))setConsent(false)}}>Aceptar y sumarme <MessageCircle aria-hidden/></button>
        <button className="topic-connect-secondary" disabled={busy} onClick={()=>setConsent(false)}>Ahora no</button>
      </div>}
    </>:<>
      {!group.active?<p>Este tema está en pausa.</p>:group.count<2?<p>¡Sos la primera persona! Esperá a que alguien más se sume.</p>:<p>Ya son {group.count}. Abrí Google Chat y sumá a los integrantes.</p>}
      {group.active&&group.simulation&&group.count>1?<><button className="topic-connect-primary" onClick={()=>setPreview(!preview)} aria-expanded={preview}>{preview?"Ocultar ejemplo":"Ver ejemplo de Google Chat"} <MessageCircle aria-hidden/></button>{preview&&<div className="topic-connect-demo-draft"><strong>Google Chat · {name}</strong><p>Nuevo chat → agregá los integrantes del grupo.</p><small>Simulación · no se contacta a nadie.</small></div>}</>:contacts.length>0&&<><a className="topic-connect-primary" href={googleChatUrl} target="_blank" rel="noopener noreferrer" onClick={()=>void copy(contacts.join(", "))}>Abrir Google Chat <ExternalLink aria-hidden/></a>
        <p className="topic-connect-hint" aria-live="polite">{copied===contacts.join(", ")?"Correos copiados. Agregalos en «Nuevo chat».":"Copiá los integrantes para crear el chat."}</p><details className="topic-connect-people"><summary>Integrantes del grupo ({contacts.length})</summary><p>Copiá los correos y agregalos en «Nuevo chat».</p><ul>{contacts.map(email=><li key={email}><span>{email}</span><button type="button" className="topic-connect-copy" onClick={()=>void copy(email)} aria-label={"Copiar "+email}>{copied===email?<Check aria-hidden/>:<Copy aria-hidden/>}</button></li>)}</ul><button type="button" className="topic-connect-secondary" onClick={()=>void copy(contacts.join(", "))}>{copied===contacts.join(", ")?"Copiados":"Copiar todos"}</button></details>
      </>}
      <div className="topic-connect-actions"><button className="topic-connect-secondary" onClick={refresh} disabled={busy}>Actualizar grupo</button><button className="topic-connect-secondary" disabled={busy} onClick={()=>void act({op:"disconnect",topic},"Saliste del grupo. Tu correo ya no se comparte.")}>Salir del grupo</button></div>
    </>}
  </section>;
}
