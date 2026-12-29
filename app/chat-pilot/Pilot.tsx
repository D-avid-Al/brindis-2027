"use client";
import {useState} from "react";
import {getApp,getApps,initializeApp} from "firebase/app";
import {getAuth,GoogleAuthProvider,inMemoryPersistence,setPersistence,signInWithPopup,signOut} from "firebase/auth";
import type {FirebaseOptions} from "../../lib/firebase-settings";
import {createChatScope} from "../../lib/google-chat-scope";
export default function Pilot({config}:{config:FirebaseOptions}){
 const [busy,setBusy]=useState(false),[status,setStatus]=useState(""),[url,setUrl]=useState("");
 async function run(){
  if(busy||url)return;
  setBusy(true);setStatus("");
  const app=getApps().some(a=>a.name==="brindis-chat-pilot")?getApp("brindis-chat-pilot"):initializeApp(config,"brindis-chat-pilot");
  const auth=getAuth(app);
  try{
   await setPersistence(auth,inMemoryPersistence);
   const provider=new GoogleAuthProvider();
   provider.addScope(createChatScope);
   provider.setCustomParameters({prompt:"select_account"});
   const result=await signInWithPopup(auth,provider);
   const token=GoogleAuthProvider.credentialFromResult(result)?.accessToken;
   if(!token)throw Error("No se autorizó Google Chat.");
   const response=await fetch("/api/chat-pilot",{method:"POST",headers:{authorization:"Bearer "+await result.user.getIdToken(),"content-type":"application/json","x-brindis":"1"},body:JSON.stringify({accessToken:token})});
   const data=await response.json() as {url?:string;error?:string};
   if(!response.ok||!data.url)throw Error(data.error||"Google no permitió crear el espacio.");
   setUrl(data.url);setStatus("Espacio de prueba creado, sin invitados.");
  }catch(e){
   const message=e instanceof Error?e.message:"No se pudo crear el espacio.";
   setStatus(message.includes("Firebase:")?"Google no completó la autorización. Revisá la pantalla de permisos o las restricciones de tu organización.":message);
  }finally{await signOut(auth).catch(()=>{});setBusy(false)}
 }
 return <main className="secondary"><section className="wrap pages" style={{maxWidth:620,paddingTop:64}}>
  <h1>Prueba de Google Chat</h1><p>Usá la cuenta organizadora. La prueba crea un espacio privado sin incorporar a ningún compañero.</p>
  <button className="primary" type="button" onClick={()=>void run()} disabled={busy||!!url}>{busy?"Autorizando…":"Autorizar y crear espacio de prueba"}</button>
  <p role="status">{status}</p>{url&&<a target="_blank" rel="noopener noreferrer" href={url}>Abrir el espacio de prueba</a>}
  <p><a href="/#deseos">Volver a Deseos 2027</a></p>
 </section></main>;
}
