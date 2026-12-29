"use client";
import {useEffect,useEffectEvent,useRef,useState} from "react";
import {getApp,getApps,initializeApp} from "firebase/app";
import {getAuth,GoogleAuthProvider,browserSessionPersistence,getRedirectResult,setPersistence,signInWithRedirect,signOut,type UserCredential} from "firebase/auth";
import type {FirebaseOptions} from "../../lib/firebase-settings";
import {createChatScope} from "../../lib/google-chat-scope";
const key="brindis:chat-organizer-pending";
function organizerAuth(config:FirebaseOptions){
 const app=getApps().some(a=>a.name==="brindis-chat-organizer")?getApp("brindis-chat-organizer"):initializeApp(config,"brindis-chat-organizer");
 return getAuth(app);
}
type Topic={topic:string;name:string;count:number};
type Run={name:string;url?:string;error?:string};
export default function Organizer({config}:{config:FirebaseOptions}){
 const [busy,setBusy]=useState(false),[active,setActive]=useState(false),[status,setStatus]=useState(""),[runs,setRuns]=useState<Run[]>([]);
 const started=useRef(false),inFlight=useRef(false),grant=useRef<{token:string;user:UserCredential["user"];expiresAt:number}|null>(null),failed=useRef(new Set<string>());
 async function process(){
  if(inFlight.current||!grant.current)return;
  if(Date.now()>=grant.current.expiresAt){await stop();setStatus("La autorización venció. Activala otra vez para continuar.");return}
  inFlight.current=true;
  try{
   const {token,user}=grant.current;
   const headers={authorization:"Bearer "+await user.getIdToken(),"content-type":"application/json","x-brindis":"1"};
   const queue=await fetch("/api/chat-organizer",{headers,cache:"no-store"});
   const data=await queue.json() as {pending?:Topic[];error?:string};
   if(!queue.ok||!data.pending)throw Error(data.error||"No se pudo leer la cola.");
   const pending=data.pending.filter(t=>!failed.current.has(t.topic));
   for(const t of pending){
    if(!grant.current)break;
    setStatus("Creando "+t.name+"…");
    const response=await fetch("/api/chat-organizer",{method:"POST",headers,body:JSON.stringify({topic:t.topic,accessToken:token})});
    const r=await response.json() as {state?:string;url?:string;error?:string};
    if(!response.ok){failed.current.add(t.topic);setRuns(previous=>[{name:t.name,error:r.error||"No se pudo crear"},...previous]);if(response.status===403){await stop();setStatus("Google rechazó el permiso. Volvé a autorizar si corresponde.");return}continue}
    if(r.state==="created")setRuns(previous=>[{name:t.name,url:r.url},...previous]);
   }
   setStatus("Activo. Se revisan los grupos pendientes cada minuto.");
  }catch(e){setStatus(e instanceof Error?e.message:"No se pudo revisar la cola.")}
  finally{inFlight.current=false}
 }
 async function stop(){grant.current=null;setActive(false);await signOut(organizerAuth(config)).catch(()=>{});}
 async function authorized(result:UserCredential){
  const token=GoogleAuthProvider.credentialFromResult(result)?.accessToken;
  if(!token)throw Error("No se autorizó Google Chat.");
  grant.current={token,user:result.user,expiresAt:Date.now()+55*60*1000};failed.current.clear();setActive(true);
  await process();
 }
 useEffect(()=>{
  if(started.current)return;started.current=true;
  let pending=false;try{pending=sessionStorage.getItem(key)==="1";sessionStorage.removeItem(key)}catch{}
  if(!pending)return;
  setBusy(true);
  void getRedirectResult(organizerAuth(config)).then(r=>{if(!r)throw Error("No se completó la autorización.");return authorized(r)}).catch(e=>{setStatus(e instanceof Error?e.message:"No se pudo autorizar.");void stop()}).finally(()=>setBusy(false));
 },[config]);
 const tick=useEffectEvent(()=>void process());
 useEffect(()=>{if(!active)return;const timer=window.setInterval(()=>tick(),60000);return()=>window.clearInterval(timer)},[active]);
 async function start(){
  if(busy||active)return;setBusy(true);setStatus("");
  const auth=organizerAuth(config);
  try{
   await setPersistence(auth,browserSessionPersistence);
   const provider=new GoogleAuthProvider();provider.addScope(createChatScope);provider.setCustomParameters({prompt:"select_account"});
   sessionStorage.setItem(key,"1");await signInWithRedirect(auth,provider);
  }catch{setBusy(false);setStatus("No se pudo autorizar. Abrí este enlace en Chrome.");}
 }
 return <main className="secondary"><section className="wrap pages" style={{maxWidth:700,paddingTop:52}}>
  <h1>Organizador de grupos</h1><p>Usá tu cuenta personal autorizada. </p><p>Se crea un espacio por tema desde que se anota la primera persona. El enlace se comparte con quienes se anotaron al tema. Los integrantes posteriores pueden requerir una invitación en Google Chat.</p>
  <p>Mantené esta pestaña abierta. La autorización de Google dura aproximadamente una hora y no guardamos tu token.</p>
  <div className="actions">{active?<><button className="primary" onClick={()=>{failed.current.clear();void process()}}>Revisar ahora</button><button className="outline" onClick={()=>void stop()}>Detener</button></>:<button className="primary" disabled={busy} onClick={()=>void start()}>{busy?"Autorizando…":"Activar creación automática"}</button>}</div>
  <p role="status">{status}</p>{runs.length>0&&<ul>{runs.map((r,i)=><li key={i}><strong>{r.name}</strong> {r.url?<a target="_blank" rel="noopener noreferrer" href={r.url}>Abrir grupo creado</a>:r.error}</li>)}</ul>}
  <p><a href="/#deseos">Volver a Deseos 2027</a></p>
 </section></main>
}
