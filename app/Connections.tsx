"use client";
import {useState} from "react";
import {Mail,UsersRound,ExternalLink} from "lucide-react";
import {connectionMailto,connectionTeams,type ConnectionView} from "../lib/connections";
import {useBrindis} from "./shared";

export function ConnectionCard({topic,name,existing,compact=false}:{topic:string;name:string;existing?:ConnectionView;compact?:boolean}){
  const {data,act,busy,refresh}=useBrindis();
  const group=existing??data.connections?.find(g=>g.topic===topic);
  const [consent,setConsent]=useState(false);
  const [preview,setPreview]=useState(false);
  const link=group?connectionMailto(group):null;
  const teams=group?connectionTeams(group):null;
  return <section className={"topic-connect"+(compact?" topic-connect-compact":"")} aria-label={"Conexión por correo: "+name}>
    <div className="topic-connect-heading"><UsersRound aria-hidden/><h2>{compact?name:"Conectá con otras personas"}</h2>{group&&<span>{group.count} de 6</span>}</div>
    {!group?<><p>Encontrá personas con el mismo interés y abran un chat en Teams.</p>
      {!consent?<button className="topic-connect-primary" disabled={busy} onClick={()=>setConsent(true)}>Me interesa conectar <Mail aria-hidden/></button>:
      <div className="topic-connect-consent"><p><strong>Compartir tu correo</strong><br/>Tu correo verificado se comparte con hasta otras 5 personas del grupo para contactarte mediante Teams o mail. Pueden no pertenecer a TELUS. Tu deseo sigue privado. Podés salir cuando quieras.</p>
        <button className="topic-connect-primary" disabled={busy} onClick={async()=>{if(await act({op:"connect",topic,accept:true},"Te sumaste al grupo."))setConsent(false)}}>Aceptar y sumarme <Mail aria-hidden/></button>
        <button className="topic-connect-secondary" disabled={busy} onClick={()=>setConsent(false)}>Ahora no</button>
      </div>}
    </>:<>
      {!group.active?<p>Este tema está en pausa. No se muestran los contactos.</p>:group.count<2?<p>¡Sos la primera persona! Cuando alguien más se sume, podrán abrir el chat.</p>:<p>Ya son {group.count}. Abrí el chat y coordinen entre ustedes.</p>}
      {group.simulation&&group.count>1?<><button className="topic-connect-primary" onClick={()=>setPreview(!preview)} aria-expanded={preview}>{preview?"Ocultar conversación de ejemplo":"Ver cómo sería el chat"} <Mail aria-hidden/></button>{preview&&<div className="topic-connect-demo-draft"><strong>Teams · 2027 · {name}</strong><p>¡Hola! Compartimos el mismo interés en Deseos 2027: {name}. ¿Coordinamos un primer encuentro?</p><small>Simulación · no se contacta a nadie.</small></div>}</>:teams&&<div className="topic-connect-links"><a className="topic-connect-primary" href={teams} target="_blank" rel="noopener noreferrer">Abrir chat en Teams <ExternalLink aria-hidden/></a>{link&&<a className="topic-connect-secondary" href={link}>Enviar por mail</a>}</div>}
      <div className="topic-connect-actions"><button className="topic-connect-secondary" onClick={refresh} disabled={busy}>Actualizar grupo</button><button className="topic-connect-secondary" disabled={busy} onClick={()=>void act({op:"disconnect",topic},"Saliste del grupo. Tu correo ya no se comparte.")}>Salir del grupo</button></div>
    </>}
  </section>;
}
