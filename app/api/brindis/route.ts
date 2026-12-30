import {authSettings} from "../../../lib/firebase-settings";
import {verifyFirebaseIdentity} from "../../../lib/firebase-identity";
import {configuredD1} from "../../../lib/d1-http";
import {configuredWishReviewer} from "../../../lib/workers-ai";
import {service,Refused} from "../../../lib/service";
export const dynamic="force-dynamic";
function send(body:unknown,status=200){return Response.json(body,{status,headers:{"Cache-Control":"private, no-store, max-age=0","Vary":"Cookie","X-Content-Type-Options":"nosniff"}})}
async function request(req:Request){
 try{
  const auth=authSettings({...process.env,BRINDIS_AUTH_PROVIDER:"firebase"});
  if(auth.mode!=="firebase"||!auth.options)return send({error:"El acceso todavía no está configurado."},503);
  const user=await verifyFirebaseIdentity(req.headers.get("authorization"),auth.options.projectId);
  if(!user)return send({error:"Ingresá con tu cuenta para ver tus deseos."},401);
  const db=configuredD1();
  if(!db)return send({error:"La base todavía no está disponible."},503);
  const facilitator=!!process.env.BRINDIS_FACILITATOR_EMAIL && user.email.toLowerCase()===process.env.BRINDIS_FACILITATOR_EMAIL.trim().toLowerCase();
  const api=service(db,{uid:user.userId,facilitator,email:user.email},{allowAutomaticChat:false,reviewWish:configuredWishReviewer()});
  const query=new URL(req.url).searchParams;
  if(req.method==="GET"){
   const groups=query.get("connections")==="1";
   const wall=query.get("mural")==="1";
   if(groups||wall){
    const [totals,connections]=await Promise.all([wall?api.mural():undefined,groups?api.connections():undefined]);
    return send({totals,connections});
   }
  }
  let id=query.get("circle");
  if(req.method==="POST"){
   if(!req.headers.get("content-type")?.startsWith("application/json")||req.headers.get("x-brindis")!=="1"||req.headers.get("sec-fetch-site")==="cross-site")return send({error:"Solicitud no permitida."},403);
   const text=await req.text();if(text.length>4096)return send({error:"Texto demasiado largo."},413);
   let body;try{body=JSON.parse(text)}catch{return send({error:"Revisá los datos."},400)}
   if(!body||typeof body!=="object"||Array.isArray(body))return send({error:"Revisá los datos."},400);
   if(body.op==="createGoogleChat")return send({error:"Usá el organizador autorizado."},403);
   id=await api.mutate(body);
  }
  const room=id?await api.room(id):null;
  return send({state:await api.snapshot(),room});
 }catch(e){if(e instanceof Refused)return send({error:e.message},e.status);
 return send({error:"No pudimos actualizar Brindis. Recargá antes de volver a intentar."},500)}
}
export const GET=request;
export const POST=request;
