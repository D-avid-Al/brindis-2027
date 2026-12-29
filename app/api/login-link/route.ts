import {configuredD1} from "../../../lib/d1-http";
import {CONTINUE_URL,customMailConfig,deliverMail,generateMailLink,reserveMail,validEmail} from "../../../lib/custom-mail";
export const dynamic="force-dynamic";
export const runtime="nodejs";
function send(status:number){return Response.json({ok:status===200},{status,headers:{"Cache-Control":"private, no-store, max-age=0","X-Content-Type-Options":"nosniff"}});}
export async function POST(req:Request) {
  const config=customMailConfig(process.env);
  if(!config)return send(503);
  if(![new URL(CONTINUE_URL).origin,"https://telus2027.vercel.app"].includes(req.headers.get("origin")??"") || req.headers.get("x-brindis")!=="1" || req.headers.get("sec-fetch-site")==="cross-site" || !req.headers.get("content-type")?.startsWith("application/json"))return send(403);
  try {
    if(Number(req.headers.get("content-length"))>1024)return send(413);
    const reader=req.body?.getReader();
    if(!reader)return send(400);
    const chunks:Uint8Array[]=[];let length=0;
    for(;;){const {value,done}=await reader.read();if(done)break;length+=value.byteLength;if(length>1024){await reader.cancel();return send(413);}chunks.push(value);}
    let body:unknown;
    try{body=JSON.parse(Buffer.concat(chunks).toString("utf8"));}catch{return send(400);}
    if(!body||typeof body!=="object"||Object.keys(body).length!==1||!("email" in body))return send(400);
    const email=validEmail(body.email);
    if(!email)return send(400);
    const db=configuredD1();
    if(!db)return send(503);
    const ip=req.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim().slice(0,128)||"unknown";
    if(!await reserveMail(db,config,email,ip))return send(200);
    const link=await generateMailLink(config,email);
    await deliverMail(config,email,link);
    return send(200);
  }catch{return send(503);}
}
