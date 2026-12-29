import {labelFor} from "./temas.ts";
import {connectionEmail} from "./connections.ts";
import {createGoogleChatSpace,ChatCreationError} from "./google-chat.ts";
export async function chatQueue(db:D1Database,minConsent=1){
 const result=await db.prepare(`SELECT c.topic,a.name,COUNT(DISTINCT c.email) AS count
 FROM topic_connections c LEFT JOIN ai_topics a ON a.id=c.topic
 WHERE c.consent_version>=?
 AND NOT EXISTS(SELECT 1 FROM settings WHERE subject='t:'||c.topic AND paused=1)
 AND NOT EXISTS(SELECT 1 FROM topic_connection_links WHERE topic=c.topic)
 GROUP BY c.topic,a.name HAVING COUNT(DISTINCT c.email)>=1 ORDER BY c.topic LIMIT 30`).bind(minConsent).all<{topic:string;name:string|null;count:number}>();
 return result.results.flatMap(r=>{const name=labelFor(r.topic,r.name?[{id:r.topic,name:r.name}]:[]);return name?[{topic:r.topic,name,count:r.count}]:[]});
}
export async function organizeChat(db:D1Database,{uid,email,token,topic,consumerAccount=false}:{uid:string;email:string;token:string;topic:string;consumerAccount?:boolean}){
 const minConsent=consumerAccount?2:1;
 const group=(await chatQueue(db,minConsent)).find(g=>g.topic===topic);
 if(!group)return {state:"skipped" as const};
 const now=Date.now();
 const run=(q:string,...a:unknown[])=>db.prepare(q).bind(...a).run();
 const first=<T>(q:string,...a:unknown[])=>db.prepare(q).bind(...a).first<T>();
 const lease=await run(`INSERT INTO topic_chat_creation(topic,uid,request_id,reserved_at)
 SELECT ?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM topic_connection_links WHERE topic=?)
 ON CONFLICT(topic) DO UPDATE SET uid=excluded.uid,request_id=CASE WHEN topic_chat_creation.uid=excluded.uid THEN topic_chat_creation.request_id ELSE excluded.request_id END,reserved_at=excluded.reserved_at
 WHERE topic_chat_creation.reserved_at<?`,topic,uid,crypto.randomUUID(),now,topic,now-120000);
 if(!lease.meta.changes)return {state:"skipped" as const};
 const lock=await first<{request_id:string}>("SELECT request_id FROM topic_chat_creation WHERE topic=? AND uid=?",topic,uid);
 if(!lock)return {state:"skipped" as const};
 const members=await db.prepare(`SELECT DISTINCT email FROM topic_connections WHERE topic=? AND consent_version>=?
 AND NOT EXISTS(SELECT 1 FROM settings WHERE subject='t:'||? AND paused=1)
 AND NOT EXISTS(SELECT 1 FROM topic_connection_links WHERE topic=?) ORDER BY email`).bind(topic,minConsent,topic,topic).all<{email:string}>();
 const emails=members.results.map(m=>connectionEmail(m.email)).filter((x):x is string=>!!x);
 if(emails.length<1){
  await run("DELETE FROM topic_chat_creation WHERE topic=? AND uid=?",topic,uid);
  return {state:"skipped" as const};
 }
 const domain=email.split("@")[1];
 try{
  const url=await createGoogleChatSpace({token,owner:email,topic,name:group.name,emails,requestId:lock.request_id,externalUserAllowed:emails.some(e=>e.split("@")[1]!==domain),consumerAccount});
  const saved=await run(`INSERT INTO topic_connection_links(topic,url,linked_by,linked_at)
   SELECT ?,?,?,? WHERE EXISTS(SELECT 1 FROM topic_connections WHERE topic=? AND consent_version>=?)
   AND NOT EXISTS(SELECT 1 FROM settings WHERE subject=? AND paused=1)
   ON CONFLICT(topic) DO NOTHING`,topic,url,"managed:"+uid,now,topic,minConsent,"t:"+topic);
  if(!saved.meta.changes)throw new Error("El espacio se creó, pero el tema cambió.");
  await run("DELETE FROM topic_chat_creation WHERE topic=? AND uid=?",topic,uid);
  return {state:"created" as const,url,count:Math.min(emails.filter(e=>e!==email).length,49)};
 }catch(e){
  if(e instanceof ChatCreationError)await run("UPDATE topic_chat_creation SET reserved_at=0 WHERE topic=? AND uid=?",topic,uid);
  throw e;
 }
}
