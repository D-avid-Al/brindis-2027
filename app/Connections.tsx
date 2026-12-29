"use client";
import {useState} from "react";
import {Copy,UsersRound,ExternalLink,MessageCircle,Check} from "lucide-react";
import {chatSpaceUrl,connectionContacts,googleChatUrl,type ConnectionView} from "../lib/connections";
import {useBrindis} from "./shared";

export function ConnectionCard({topic,name,existing,compact=false}:{topic:string;name:string;existing?:ConnectionView;compact?:boolean}){
  const {data,act,busy}=useBrindis();
  const group=existing??data.connections?.find(g=>g.topic===topic);
  const [copied,setCopied]=useState("");
  const [editing,setEditing]=useState(false);
  const [url,setUrl]=useState("");
  const contacts=group?connectionContacts(group):[];
  async function copy(text:string){
    if(!text)return;
    try{await navigator.clipboard.writeText(text);setCopied(text);}catch{setCopied("");}
  }
  return <section className={"topic-connect"+(compact?" topic-connect-compact":"")} aria-label={"Conexión: "+name}>
    <div className="topic-connect-heading"><UsersRound aria-hidden/><h2>{compact?name:"Conectá con otras personas"}</h2>{group&&<span>{group.count} {group.count===1?"persona":"personas"}</span>}</div>
    {!group?<><p>Al sumarte, compartís tu correo con los integrantes para conectar por Google Chat.</p>
      <button className="topic-connect-primary" disabled={busy} onClick={()=>void act({op:"connect",topic,accept:true,scope:"all-topic"},"Te sumaste al grupo.")}>Unirme al grupo <MessageCircle aria-hidden/></button>
    </>:<>
      {!group.active?<p>Este tema está en pausa.</p>:group.chatUrl&&!editing?
        <div className="topic-connect-links">{group.simulation?<button className="topic-connect-primary" disabled>Ir al chat del grupo (demo)</button>:<a className="topic-connect-primary" href={group.chatUrl} target="_blank" rel="noopener noreferrer">Ir al chat del grupo <ExternalLink aria-hidden/></a>}
          {compact&&group.canEditLink&&<button className="topic-connect-secondary" onClick={()=>{setUrl(group.chatUrl??"");setEditing(true)}}>Cambiar enlace</button>}
        </div>:
        <><p>Creá el espacio una vez y compartí su enlace con el grupo.</p>
          <a className="topic-connect-primary" href={googleChatUrl} target="_blank" rel="noopener noreferrer" onClick={()=>void copy(contacts.join(", "))}>Crear espacio en Google Chat <ExternalLink aria-hidden/></a>
          <form className="topic-connect-link-form" onSubmit={async e=>{e.preventDefault();if(await act({op:"linkChat",topic,url},"Enlace del chat guardado.")){setEditing(false);setUrl("")}}}>
            <label htmlFor={"chat-link-"+topic}>Enlace del espacio</label>
            <div><input id={"chat-link-"+topic} type="url" value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://chat.google.com/room/…" maxLength={600} required/><button className="topic-connect-primary" disabled={busy||!chatSpaceUrl(url)}>Guardar enlace</button></div>
            {editing&&<button type="button" className="topic-connect-secondary" onClick={()=>setEditing(false)}>Cancelar</button>}
          </form>
        </>}
      {contacts.length>0&&group.active&&<details className="topic-connect-people"><summary>Integrantes ({contacts.length})</summary><p>Copiá sus correos para invitarlos al espacio.</p><ul>{contacts.map(email=><li key={email}><span>{email}</span><button type="button" className="topic-connect-copy" onClick={()=>void copy(email)} aria-label={"Copiar "+email}>{copied===email?<Check aria-hidden/>:<Copy aria-hidden/>}</button></li>)}</ul><button type="button" className="topic-connect-secondary" onClick={()=>void copy(contacts.join(", "))}>{copied===contacts.join(", ")?"Copiados":"Copiar todos"}</button></details>}
      {compact&&<button className="topic-connect-secondary" disabled={busy} onClick={()=>void act({op:"disconnect",topic},"Saliste del grupo. Tu correo ya no se comparte.")}>Salir del grupo</button>}
    </>}
  </section>;
}
