"use client";
import {useEffect,useRef,useState} from "react";
import {getApp,getApps,initializeApp} from "firebase/app";
import {getAuth,GoogleAuthProvider,browserSessionPersistence,getRedirectResult,setPersistence,signInWithPopup,signInWithRedirect,signOut,type UserCredential} from "firebase/auth";
import type {FirebaseOptions} from "../../lib/firebase-settings";
import {createChatScope} from "../../lib/google-chat-scope";
import {preferGoogleRedirect} from "../../lib/google-login";
const redirectKey="brindis:chat-pilot-pending";
function pilotAuth(config:FirebaseOptions){
 const app=getApps().some(a=>a.name==="brindis-chat-pilot")?getApp("brindis-chat-pilot"):initializeApp(config,"brindis-chat-pilot");
 return getAuth(app);
}
function readable(error:unknown){
 const message=error instanceof Error?error.message:"No se pudo crear el espacio.";
 return message.includes("Firebase:")||message.includes("window.open")?"Google no completó la autorización. Abrí esta página directamente en Chrome y revisá los permisos de tu organización.":message;
}
export default function Pilot({config}:{config:FirebaseOptions}){
 const [busy,setBusy]=useState(false),[status,setStatus]=useState(""),[url,setUrl]=useState("");
 const resumed=useRef(false);
 async function finish(result:UserCredential){
  const token=GoogleAuthProvider.credentialFromResult(result)?.accessToken;
  if(!token)throw Error("No se autorizó Google Chat.");
  const response=await fetch("/api/chat-pilot",{method:"POST",headers:{authorization:"Bearer "+await result.user.getIdToken(),"content-type":"application/json","x-brindis":"1"},body:JSON.stringify({accessToken:token})});
  const data=await response.json() as {url?:string;error?:string};
  if(!response.ok||!data.url)throw Error(data.error||"Google no permitió crear el espacio.");
  setUrl(data.url);setStatus("Espacio de prueba creado, sin invitados.");
 }
 useEffect(()=>{
  if(resumed.current)return;resumed.current=true;
  let pending=false;
  try{pending=sessionStorage.getItem(redirectKey)==="1";sessionStorage.removeItem(redirectKey)}catch{}
  if(!pending)return;
  const auth=pilotAuth(config);
  setBusy(true);setStatus("Comprobando autorización…");
  void getRedirectResult(auth).then(result=>{
   if(!result)throw Error("No se completó la autorización. Abrí esta página desde Chrome y volvé a intentar.");
   return finish(result);
  }).catch(e=>setStatus(readable(e))).finally(async()=>{await signOut(auth).catch(()=>{});setBusy(false)});
 },[config]);
 async function run(){
  if(busy||url)return;
  setBusy(true);setStatus("");
  const auth=pilotAuth(config);
  let redirecting=false;
  const provider=new GoogleAuthProvider();
  provider.addScope(createChatScope);
  provider.setCustomParameters({prompt:"select_account"});
  const redirect=async()=>{
   sessionStorage.setItem(redirectKey,"1");redirecting=true;
   try{await signInWithRedirect(auth,provider)}catch(e){redirecting=false;sessionStorage.removeItem(redirectKey);throw e}
  };
  try{
   await setPersistence(auth,browserSessionPersistence);
   if(typeof window.open!=="function"||preferGoogleRedirect(navigator.userAgent,navigator.maxTouchPoints)){await redirect();return}
   try{await finish(await signInWithPopup(auth,provider))}
   catch(e){
    const code=(e as {code?:string})?.code;
    if(code==="auth/popup-blocked"||code==="auth/operation-not-supported-in-this-environment"||String(e).includes("window.open")){await redirect();return}
    throw e
   }
  }catch(e){setStatus(readable(e))}
  finally{if(!redirecting){await signOut(auth).catch(()=>{});setBusy(false)}}
 }
 return <main className="secondary"><section className="wrap pages" style={{maxWidth:620,paddingTop:64}}>
  <h1>Prueba de Google Chat</h1><p>Usá tu cuenta personal o la cuenta organizadora autorizada. La prueba crea un espacio privado sin invitados.</p>
  <button className="primary" type="button" onClick={()=>void run()} disabled={busy||!!url}>{busy?"Autorizando…":"Autorizar y crear espacio de prueba"}</button>
  <p role="status">{status}</p>{url&&<a target="_blank" rel="noopener noreferrer" href={url}>Abrir el espacio de prueba</a>}
  <p>{url&&<a href="/chat-organizer">Abrir el organizador de grupos</a>}</p>
  <p><a href="/#deseos">Volver a Deseos 2027</a></p>
 </section></main>;
}
