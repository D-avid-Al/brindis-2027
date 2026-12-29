"use client";
import {useState} from "react";
import {Copy,UsersRound,ExternalLink,MessageCircle,Check,Clock3} from "lucide-react";
import {connectionContacts,type ConnectionView} from "../lib/connections";
import {useBrindis} from "./shared";

export function ConnectionCard({topic,name,existing,compact=false}:{topic:string;name:string;existing?:ConnectionView;compact?:boolean}){
  const {data,act,busy}=useBrindis();
  const group=existing??data.connections?.find(g=>g.topic===topic);
  const [copied,setCopied]=useState("");
  const contacts=group?connectionContacts(group):[];
  async function copy(text:string){
    if(!text)return;
    try{await navigator.clipboard.writeText(text);setCopied(text)}catch{setCopied("")}
  }
  return <section className={"topic-connect"+(compact?" topic-connect-compact":"")} aria-label={"Conexión: "+name}>
    <div className="topic-connect-heading"><UsersRound aria-hidden/><h2>{compact?name:"Conectá con otras personas"}</h2>{group&&<span>{group.count} {group.count===1?"persona":"personas"}</span>}</div>
    {!group?<><p>Al sumarte, compartís tu correo con los integrantes para conectar por Google Chat.</p>
      <button className="topic-connect-primary" disabled={busy} onClick={()=>void act({op:"connect",topic,accept:true,scope:"all-topic"},"Te sumaste al grupo.")}>Unirme al grupo <MessageCircle aria-hidden/></button>
    </>:<>
      {!group.active?<p>Este tema está en pausa.</p>:group.chatUrl?
        <div className="topic-connect-links">{group.simulation?<button className="topic-connect-primary" disabled>Ir al chat del grupo (demo)</button>:<a className="topic-connect-primary" href={group.chatUrl} target="_blank" rel="noopener noreferrer">Ir al chat del grupo <ExternalLink aria-hidden/></a>}</div>:
        <div className="topic-connect-pending" role="status">
          <Clock3 aria-hidden/>
          <div><strong>{group.count<2?"Esperando a más personas":"Chat pendiente"}</strong><p>{group.count<2?"El chat se habilitará cuando se sume alguien más.":"El enlace aparecerá acá cuando el grupo esté listo."}</p></div>
          {group.simulation&&group.count>=2&&<button type="button" className="topic-connect-secondary" disabled={busy} onClick={()=>void act({op:"linkChat",topic,url:"https://chat.google.com/room/DEMO2027SPACE"},"Espacio de ejemplo listo.")}>Simular chat listo</button>}
        </div>}
      {compact&&contacts.length>0&&group.active&&<details className="topic-connect-people"><summary>Integrantes ({contacts.length})</summary><ul>{contacts.map(email=><li key={email}><span>{email}</span><button type="button" className="topic-connect-copy" onClick={()=>void copy(email)} aria-label={"Copiar "+email}>{copied===email?<Check aria-hidden/>:<Copy aria-hidden/>}</button></li>)}</ul></details>}
      {compact&&<button className="topic-connect-secondary" disabled={busy} onClick={()=>void act({op:"disconnect",topic},"Saliste del grupo. Tu correo ya no se comparte.")}>Salir del grupo</button>}
    </>}
  </section>;
}
