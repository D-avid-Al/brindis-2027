import {connectionEmail,chatSpaceUrl} from "./connections.ts";
export class ChatCreationError extends Error {
 status:number; constructor(message:string,status:number=502){super(message);this.status=status}
}
export async function createGoogleChatSpace({token,owner,topic,name,emails,requestId,externalUserAllowed=true}:{token:string;owner:string;topic:string;name:string;emails:string[];requestId:string;externalUserAllowed?:boolean},request:typeof fetch=fetch){
 if(!/^[A-Za-z0-9._~-]{20,3500}$/.test(token))throw new ChatCreationError("Autorizá Google Chat para crear el espacio.",400);
 const headers={Authorization:"Bearer "+token};
 const profile=await request("https://openidconnect.googleapis.com/v1/userinfo",{headers,cache:"no-store",signal:AbortSignal.timeout(7000)});
 if(!profile.ok)throw new ChatCreationError("Volvé a autorizar Google Chat.",401);
 const me=await profile.json() as {email?:string;email_verified?:boolean};
 if(me.email_verified!==true||connectionEmail(me.email)!==connectionEmail(owner))throw new ChatCreationError("Usá la misma cuenta de Google con la que ingresaste a Deseos 2027.",403);
 const members=[...new Set(emails.map(connectionEmail).filter((email):email is string=>!!email&&email!==connectionEmail(owner)))];
 // The official setup API allows 49 initial invitees; the space itself is not capped at 50.
 const displayName=("Deseos 2027 · "+name+" · "+topic.slice(-6)).slice(0,128);
 const response=await request("https://chat.googleapis.com/v1/spaces:setup",{
  method:"POST",headers:{...headers,"Content-Type":"application/json"},cache:"no-store",signal:AbortSignal.timeout(18000),
  body:JSON.stringify({space:{spaceType:"SPACE",displayName,externalUserAllowed,spaceDetails:{description:"Grupo de afinidad de Deseos 2027"}},requestId,memberships:members.slice(0,49).map(email=>({member:{name:"users/"+email,type:"HUMAN"}}))})
 });
 if(!response.ok){
  if(response.status===403||response.status===401)throw new ChatCreationError("Google no autorizó crear el espacio. Usá una cuenta de Workspace con Chat habilitado o crealo manualmente.",403);
  if(response.status===409)throw new ChatCreationError("Ya existe un espacio con ese nombre. Pegá su enlace para continuar.",409);
  throw new ChatCreationError("Google Chat no pudo crear el espacio. Volvé a intentar.")
 }
 const space=await response.json() as {name?:string;spaceUri?:string};
 const id=typeof space.name==="string"?space.name.match(/^spaces\/([A-Za-z0-9_-]{5,100})$/)?.[1]:null;
 const url=chatSpaceUrl(space.spaceUri)??(id?chatSpaceUrl("https://chat.google.com/room/"+id):null);
 if(!url)throw new ChatCreationError("Google creó una respuesta sin enlace. Revisá Google Chat antes de volver a intentar.");
 return url;
}
