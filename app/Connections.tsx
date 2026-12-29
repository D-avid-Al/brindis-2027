"use client";
import {useState} from "react";
import {Copy,UsersRound,ExternalLink,MessageCircle,Check} from "lucide-react";
import {chatSpaceUrl,connectionContacts,googleChatUrl,type ConnectionView} from "../lib/connections";
import {useBrindis} from "./shared";
import {GoogleAuthProvider,reauthenticateWithPopup} from "firebase/auth";
import {firebaseAuth} from "../lib/firebase-browser";
import {createChatScope} from "../lib/google-chat-scope";

export function ConnectionCard({topic,name,existing,compact=false}:{topic:string;name:string;existing?:ConnectionView;compact?:boolean}){
  const {data,act,busy,chatConfig}=useBrindis();
  const group=existing??data.connections?.find(g=>g.topic===topic);
  const [copied,setCopied]=useState("");
  const [editing,setEditing]=useState(false);
  const [url,setUrl]=useState("");
  const [creating,setCreating]=useState(false);
  const [manual,setManual]=useState(false);
  const [issue,setIssue]=useState("");
  const contacts=group?connectionContacts(group):[];
  const autoAvailable=!!chatConfig||!!group?.simulation;
  async function autoCreate(){
    if(creating||!group||group.chatUrl)return;
    if(group.simulation){
      await act({op:"linkChat",topic,url:"https://chat.google.com/room/DEMO2027SPACE"},"Espacio de ejemplo listo.");return;
    }
    if(!chatConfig){setManual(true);return}
    setCreating(true);setIssue("");
    try{
      const auth=firebaseAuth(chatConfig),user=auth.currentUser;
      if(!user||!user.providerData.some(p=>p.providerId==="google.com")){
        setIssue("Para crear automáticamente, ingresá con Google. También podés usar un espacio existente.");
        setManual(true);return;
      }
      const provider=new GoogleAuthProvider();
      provider.addScope(createChatScope);
      provider.setCustomParameters({login_hint:user.email??""});
      const result=await reauthenticateWithPopup(user,provider);
      const token=GoogleAuthProvider.credentialFromResult(result)?.accessToken;
      if(!token)throw Error("No se autorizó Google Chat.");
      if(!await act({op:"createGoogleChat",topic,accessToken:token},"Espacio de Google Chat creado."))setManual(true);
    }catch{setIssue("Google Chat no quedó autorizado. Volvé a intentar o usá un espacio existente.");setManual(true)}
    finally{setCreating(false)}
  }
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
        <><p>Creá el chat del tema e invitá a los integrantes.</p>
          {!editing&&autoAvailable&&<><button className="topic-connect-primary" type="button" disabled={busy||creating} onClick={()=>void autoCreate()}>{creating?"Creando…":"Crear grupo en Google Chat"} <MessageCircle aria-hidden/></button><button className="topic-connect-secondary" type="button" onClick={()=>setManual(!manual)} aria-expanded={manual}>Ya tengo un espacio</button></>}
          {issue&&<p role="status">{issue}</p>}
          {(editing||manual||!autoAvailable)&&<>
          <a className="topic-connect-primary" href={googleChatUrl} target="_blank" rel="noopener noreferrer" onClick={()=>void copy(contacts.join(", "))}>Abrir Google Chat <ExternalLink aria-hidden/></a>
          <form className="topic-connect-link-form" onSubmit={async e=>{e.preventDefault();if(await act({op:"linkChat",topic,url},"Enlace del chat guardado.")){setEditing(false);setUrl("")}}}>
            <label htmlFor={"chat-link-"+topic}>Enlace del espacio</label>
            <div><input id={"chat-link-"+topic} type="url" value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://chat.google.com/room/…" maxLength={600} required/><button className="topic-connect-primary" disabled={busy||!chatSpaceUrl(url)}>Guardar enlace</button></div>
            {editing&&<button type="button" className="topic-connect-secondary" onClick={()=>setEditing(false)}>Cancelar</button>}
          </form>
          </>}
        </>}
      {contacts.length>0&&group.active&&<details className="topic-connect-people"><summary>Integrantes ({contacts.length})</summary><p>Copiá sus correos para invitarlos al espacio.</p><ul>{contacts.map(email=><li key={email}><span>{email}</span><button type="button" className="topic-connect-copy" onClick={()=>void copy(email)} aria-label={"Copiar "+email}>{copied===email?<Check aria-hidden/>:<Copy aria-hidden/>}</button></li>)}</ul><button type="button" className="topic-connect-secondary" onClick={()=>void copy(contacts.join(", "))}>{copied===contacts.join(", ")?"Copiados":"Copiar todos"}</button></details>}
      {compact&&<button className="topic-connect-secondary" disabled={busy} onClick={()=>void act({op:"disconnect",topic},"Saliste del grupo. Tu correo ya no se comparte.")}>Salir del grupo</button>}
    </>}
  </section>;
}
