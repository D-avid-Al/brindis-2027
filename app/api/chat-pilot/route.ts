import {authSettings} from "../../../lib/firebase-settings";
import {verifyFirebaseIdentity} from "../../../lib/firebase-identity";
import {createGoogleChatSpace,ChatCreationError} from "../../../lib/google-chat";
export const dynamic="force-dynamic";
const send=(data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"private, no-store"}});
export async function POST(req:Request){
 try{
  if(req.headers.get("x-brindis")!=="1"||req.headers.get("sec-fetch-site")==="cross-site"||!req.headers.get("content-type")?.startsWith("application/json"))return send({error:"Solicitud no permitida."},403);
  const auth=authSettings({...process.env,BRINDIS_AUTH_PROVIDER:"firebase"});
  if(auth.mode!=="firebase"||!auth.options)return send({error:"Acceso no configurado."},503);
  const user=await verifyFirebaseIdentity(req.headers.get("authorization"),auth.options.projectId);
  const organizer=process.env.BRINDIS_CHAT_ORGANIZER_EMAIL?.trim().toLowerCase();
  const personal=process.env.BRINDIS_CHAT_PILOT_EMAIL?.trim().toLowerCase();
  const isPersonal=!!personal&&user?.email.toLowerCase()===personal;
  if(!user||(!isPersonal&&(!organizer||user.email.toLowerCase()!==organizer)))return send({error:"Ingresá con la cuenta organizadora autorizada."},403);
  const raw=await req.text();
  if(raw.length>4096)return send({error:"Solicitud no permitida."},400);
  const {accessToken}=JSON.parse(raw);
  if(typeof accessToken!=="string")return send({error:"No se autorizó Google Chat."},400);
  // An idempotent, single-user test; no wishes or contact records are read.
  const url=await createGoogleChatSpace({token:accessToken,owner:user.email,topic:isPersonal?"pilot-personal":"pilot",name:"Prueba de conexión",emails:[],requestId:isPersonal?"c50b0db6-5c51-4d7a-aa0a-8c7ebf8595a1":"237ddbdc-48aa-46cf-aacf-9b5206f358ae",externalUserAllowed:false,consumerAccount:isPersonal});
  return send({url});
 }catch(e){return e instanceof ChatCreationError?send({error:e.message},e.status):send({error:"No se pudo completar la prueba."},500)}
}
