import {authSettings} from "../../../lib/firebase-settings";
import {verifyFirebaseIdentity} from "../../../lib/firebase-identity";
import {configuredD1} from "../../../lib/d1-http";
import {chatQueue,organizeChat} from "../../../lib/chat-organizer";
import {ChatCreationError} from "../../../lib/google-chat";
export const dynamic="force-dynamic";
export const maxDuration=60;
const send=(data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"private, no-store"}});
async function request(req:Request){
 try{
  const auth=authSettings({...process.env,BRINDIS_AUTH_PROVIDER:"firebase"});
  if(auth.mode!=="firebase"||!auth.options)return send({error:"Acceso no configurado."},503);
  const user=await verifyFirebaseIdentity(req.headers.get("authorization"),auth.options.projectId);
  const organizer=process.env.BRINDIS_CHAT_PILOT_EMAIL?.trim().toLowerCase();
  if(!organizer||!user||user.email.toLowerCase()!==organizer)return send({error:"Ingresá con la cuenta organizadora autorizada."},403);
  const db=configuredD1();if(!db)return send({error:"Base no disponible."},503);
  if(req.method==="GET")return send({pending:await chatQueue(db,2)});
  if(req.headers.get("x-brindis")!=="1"||req.headers.get("sec-fetch-site")==="cross-site"||!req.headers.get("content-type")?.startsWith("application/json"))return send({error:"Solicitud no permitida."},403);
  const raw=await req.text();if(raw.length>4096)return send({error:"Solicitud no permitida."},400);
  const {accessToken,topic}=JSON.parse(raw);
  if(typeof accessToken!=="string"||typeof topic!=="string"||topic.length>80)return send({error:"Solicitud inválida."},400);
  return send(await organizeChat(db,{uid:user.userId,email:user.email,token:accessToken,topic,consumerAccount:true}));
 }catch(e){return e instanceof ChatCreationError?send({error:e.message},e.status):send({error:"No pudimos crear el grupo. Revisá el estado antes de repetir."},500)}
}
export const GET=request;
export const POST=request;
