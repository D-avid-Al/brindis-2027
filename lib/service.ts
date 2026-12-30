import {createHash} from "node:crypto";
import type {WishReviewer} from "./workers-ai.ts";
import {labelFor,shareableTopic,visibleTotals} from "./temas.ts";
import {partition} from "./partition.ts";
import {catalog,demos,privateOnly,fold} from "./afinidad.ts";
import {buenosAiresDay} from "./time.ts";
import {ChatCreationError,createGoogleChatSpace} from "./google-chat.ts";
import {chatSpaceUrl,connectionEmail,type ConnectionView} from "./connections.ts";
export type Actor={uid:string,facilitator:boolean,email?:string};
type Json=Record<string,unknown>;
type Circle={id:string,topic:string,title:string,goal:string,owner:string};
type Stat={id:string,n:number,total:number,done:number,late:number,free:number};
export class Refused extends Error{status:number;constructor(message:string,status=400){super(message);this.status=status}}
function reject(message="No tenés permiso para hacer eso.",status=403):never{throw new Refused(message,status)}
function field(v:unknown,max=160,min=1,shared=false){
 if(typeof v!=="string")reject("Revisá los campos.",400);
 const s=v.replace(/\s+/g,' ').trim();
 if(s.length<min||s.length>max)reject("Usá entre "+min+" y "+max+" caracteres.",400);
 if(shared&&privateOnly(s))reject("Para compartir, evitá contactos, datos privados y temas sensibles.",400);
 return s
}
const sid=()=>crypto.randomUUID();
const defined=(id:string)=>catalog.find(x=>x.id===id);
export function service(db:D1Database, actor: Actor, {previewExamples=false,allowAutomaticChat=false,reviewWish}:{previewExamples?:boolean;allowAutomaticChat?:boolean;reviewWish?:WishReviewer} = {}) {
 const {uid,facilitator}=actor;
 if(!uid)reject("Iniciá sesión para ver tu lista.",401);
 const prep=(q:string,...a:unknown[])=>db.prepare(q).bind(...a);
 const all=async<T>(q:string,...a:unknown[])=>(await prep(q,...a).all<T>()).results;
 const first=<T>(q:string,...a:unknown[])=>prep(q,...a).first<T>();
 const run=(q:string,...a:unknown[])=>prep(q,...a).run();
 const lookup=async(id:string):Promise<Circle>=>{
  const item=demos.find(x=>x.id===id);
  if(item&&(previewExamples||await member(id)))return {...item,owner:""};
  return await first<Circle>("SELECT id,topic,title,goal,owner FROM circles WHERE id=?",id)??reject("El círculo ya no está disponible.",404)
 };
 const member=async(c:string)=>first<{alias:string}>("SELECT alias FROM members WHERE circle=? AND uid=?",c,uid);
 const paused=async(...keys:string[])=>!!await first("SELECT subject FROM settings WHERE paused=1 AND subject IN ("+keys.map(()=>"?").join(",")+")",...keys);
 async function connections(){
  const rows=await all<{topic:string,cohort:number,email:string,own:number,name:string|null,paused:number|null,url:string|null,editLink:number,personalConsent:number,muralConsent:number}>(
   `SELECT mine.topic,mine.cohort,peer.email,peer.uid=? AS own,mine.consent_version>=2 AS personalConsent,mine.consent_version>=3 AS muralConsent,a.name,s.paused,l.url,
     CASE WHEN l.linked_by LIKE 'managed:%' THEN 0 WHEN l.linked_by=? OR NOT EXISTS(SELECT 1 FROM topic_connections member WHERE member.topic=mine.topic AND member.uid=l.linked_by AND member.consent_version>=1) THEN 1 ELSE 0 END AS editLink
     FROM topic_connections mine JOIN topic_connections peer ON peer.topic=mine.topic AND peer.consent_version>=1
     LEFT JOIN ai_topics a ON a.id=mine.topic LEFT JOIN settings s ON s.subject='t:'||mine.topic
     LEFT JOIN topic_connection_links l ON l.topic=mine.topic
     WHERE mine.uid=? AND mine.consent_version>=1 ORDER BY mine.topic,peer.joined_at,peer.uid`,uid,uid,uid);
  const groups:ConnectionView[]=[];
  for(const row of rows){
   let group=groups.find(g=>g.topic===row.topic);
   if(!group){
    const name=labelFor(row.topic,row.name?[{id:row.topic,name:row.name}]:[]);
    const active=!!name&&!row.paused;
    group={topic:row.topic,name:name??"Tema del mural",cohort:1,count:0,emails:[],active,chatUrl:active?chatSpaceUrl(row.url):null,canEditLink:active&&!!row.editLink,personalOrganizerAccepted:!!row.personalConsent,muralInterestAccepted:!!row.muralConsent};
    groups.push(group)
   }
   group.count++;
   if(!row.own&&group.active){const email=connectionEmail(row.email);if(email&&!group.emails.includes(email))group.emails.push(email)}
  }
  return groups;
 }
 // One read for the initial view and each visible-page refresh. UNION counts
 // each (topic, uid) once, even for repeat wishes and a matching opt-in.
 async function mural(){
  const rows=await all<{topic:string;participants:number;name:string|null}>(
   `WITH people AS (
      SELECT shared_topic AS topic,uid FROM wishes WHERE shared_topic IS NOT NULL
      UNION
      SELECT topic,uid FROM topic_connections WHERE consent_version>=3
    )
    SELECT p.topic,COUNT(*) AS participants,a.name
    FROM people p
    LEFT JOIN ai_topics a ON a.id=p.topic
    LEFT JOIN settings s ON s.subject='t:'||p.topic
    WHERE coalesce(s.paused,0)=0 AND p.topic NOT LIKE 'ai-demo-%'
      AND p.topic NOT LIKE 'sample-%' AND trim(p.uid)<>''
    GROUP BY p.topic,a.name`);
  const extra=rows.flatMap(row=>row.name ? [{id:row.topic,name:row.name}] : []);
  return visibleTotals(rows,()=>false,extra);
 }
 async function snapshot(){
  const [mine,real,settings,stats,joined,totals,aiTopics,joinedConnections]=await Promise.all([
   all<{id:string,body:string,preference:string|null,sharedTopic:string|null,aiTopic:string|null,aiPending:number}>("SELECT id,body,preference,shared_topic AS sharedTopic,ai_topic AS aiTopic,(ai_opt_in=1 AND ai_reviewed_at IS NULL) AS aiPending FROM wishes WHERE uid=? ORDER BY created DESC,rowid DESC",uid),
   all<Circle>("SELECT id,topic,title,goal,owner FROM circles ORDER BY created DESC"),
   all<{subject:string,paused:number,tip:string|null}>("SELECT subject,paused,tip FROM settings"),
   all<Stat>("WITH totals AS (SELECT circle,COUNT(*) AS total,SUM(done) AS done,SUM(CASE WHEN done=0 AND due<? THEN 1 ELSE 0 END) AS late,SUM(CASE WHEN done=0 AND volunteer IS NULL THEN 1 ELSE 0 END) AS free FROM steps GROUP BY circle) SELECT m.circle AS id,COUNT(*) AS n,coalesce(t.total,0) AS total,coalesce(t.done,0) AS done,coalesce(t.late,0) AS late,coalesce(t.free,0) AS free FROM members m LEFT JOIN totals t ON t.circle=m.circle GROUP BY m.circle",buenosAiresDay()),
   all<{circle:string,alias:string}>("SELECT circle,alias FROM members WHERE uid=?",uid),
   mural(),
   all<{id:string,name:string,why:string}>("SELECT id,name,why FROM ai_topics"),
   connections()
  ]);
  const setting=(k:string)=>settings.find(x=>x.subject===k);
  const active=real.filter(c=>!setting("c:"+c.id)?.paused);
  const topicPaused=(k:string)=>!!setting("t:"+k)?.paused;
  const {wishes:grouped,topics:choices}=partition(mine,active,topicPaused,aiTopics);
  const wishes=grouped.map((w,i)=>({...w,sharedTopic:mine[i].sharedTopic,aiPending:!!mine[i].aiPending}));
  if(facilitator)for(const r of real)if(!choices.some(t=>t.id===r.topic))choices.push({id:r.topic,name:r.title,why:"revisar una propuesta compartida",paused:!!setting("t:"+r.topic)?.paused});
  // Only the server can enable fictional circles in development. Old memberships stay accessible.
  const legacy=demos.filter(d=>(previewExamples||joined.some(m=>m.circle===d.id))&&!real.some(c=>c.id===d.id));
  const circles=[...real,...legacy.map(d=>({...d,owner:""}))].map(c=>{
   const entry=setting("c:"+c.id);
   const mine=joined.find(m=>m.circle===c.id);
   const d=legacy.find(x=>x.id===c.id);
   const s=stats.find(x=>x.id===c.id);
   const disabled=!!entry?.paused||!!setting("t:"+c.topic)?.paused;
   return {id:c.id,title:c.title,goal:c.goal,topic:c.topic,alias:mine?.alias||null,owner:c.owner===uid,
    count:s?.n||0,demo:!!d,suggest:d?.suggest||"Elegir un momento para el primer encuentro",
    paused:!!entry?.paused,disabled,tip:mine||facilitator?entry?.tip||null:null,
    stats:facilitator||mine?{total:s?.total||0,done:s?.done||0,late:s?.late||0,free:s?.free||0}:null}
  }).filter(c=>!c.disabled||c.alias||facilitator);
  return {facilitator,canAutoCreateChat:facilitator||allowAutomaticChat,wishes,circles,topics:choices,totals,connections:joinedConnections}
 }
 async function room(id:string){
  if(!await member(id))reject();
  const [members,steps,notes]=await Promise.all([
   all<{alias:string,you:number}>("SELECT alias,uid=? AS you FROM members WHERE circle=? ORDER BY since",uid,id),
   all<{id:string,body:string,by:string,mine:number,alias:string|null,responsible:number,done:number,due:string|null}>("SELECT s.id,s.body,coalesce(a.alias,'Integrante anterior') AS 'by',s.author=? AS mine,v.alias,s.volunteer=? AS responsible,s.done,s.due FROM steps s LEFT JOIN members a ON a.uid=s.author AND a.circle=s.circle LEFT JOIN members v ON v.uid=s.volunteer AND v.circle=s.circle WHERE s.circle=? ORDER BY s.created,s.rowid",uid,uid,id),
   all<{id:string,body:string,alias:string,mine:number,created:number}>("SELECT n.id,n.body,m.alias,n.uid=? AS mine,n.created FROM notes n JOIN members m ON n.circle=m.circle AND n.uid=m.uid WHERE n.circle=? ORDER BY n.created DESC,n.rowid DESC LIMIT 50",uid,id)
  ]);
  return {id,members,steps,notes:notes.reverse()}
 }
 // An opted-in wish is saved before inference; failed calls stay queued for the periodic reviewer.
 async function reviewNewWish(id:string, body:string, now:number){
  if(!reviewWish)return;
  try{
   const from=now-86400000;
   const quota=await first<{personal:number,total:number}>("SELECT COUNT(CASE WHEN uid=? THEN 1 END) AS personal,COUNT(*) AS total FROM wishes WHERE ai_opt_in=1 AND created>=?",uid,from);
   if(!quota||quota.personal>20||quota.total>150)return;
   const extra=await all<{id:string,name:string,why:string}>("SELECT id,name,why FROM ai_topics ORDER BY name LIMIT 160");
   const topics=[...catalog,...extra];
   const decision=await reviewWish(body,topics);
   let topic="topicId" in decision?decision.topicId:null;
   const eligible="id=? AND uid=? AND body=? AND ai_opt_in=1 AND ai_reviewed_at IS NULL AND preference IS NULL";
   if("name" in decision){
    const name=decision.name;
    if(!/^[\p{L}][\p{L}\p{N} +/\-]{1,44}$/u.test(name)||privateOnly(name))return;
    const existing=topics.find(t=>fold(t.name)===fold(name));
    topic=existing?.id??"ai-"+createHash("sha256").update(fold(name)).digest("hex").slice(0,16);
    if(!existing)await run("INSERT OR IGNORE INTO ai_topics(id,name,why) SELECT ?,?,? WHERE EXISTS (SELECT 1 FROM wishes WHERE "+eligible+")",topic,name,"aprender o avanzar en este tema",id,uid,body);
   }else if(topic!==null&&!topics.some(t=>t.id===topic))return;
   await run("UPDATE wishes SET ai_topic=?,shared_topic=CASE WHEN ? IS NOT NULL AND NOT EXISTS(SELECT 1 FROM settings WHERE subject=? AND paused=1) THEN ? ELSE NULL END,ai_reviewed_at=? WHERE "+eligible,topic,topic,topic?"t:"+topic:null,topic,Date.now(),id,uid,body);
  }catch{/* Keep the saved wish intact and eligible for a later review. */}
 }
 async function mutate(b:Json):Promise<string|null>{
  const op=b.op; const now=Date.now();
  const id=typeof b.id==="string"?b.id:"";
  if(op==="createGoogleChat"){
   if(!allowAutomaticChat&&!facilitator)reject("La creación automática todavía está en prueba.",403);
   const topic=field(b.topic,80),email=connectionEmail(actor.email);
   if(!email||typeof b.accessToken!=="string")reject("Autorizá Google Chat.",400);
   const group=(await connections()).find(g=>g.topic===topic&&g.active);
   if(!group)reject();
   if(group.chatUrl)return null;
   // A per-topic lease prevents two people creating separate spaces concurrently.
   const lease=await run(`INSERT INTO topic_chat_creation(topic,uid,request_id,reserved_at)
    SELECT ?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM topic_connection_links WHERE topic=?)
    ON CONFLICT(topic) DO UPDATE SET uid=excluded.uid,request_id=CASE WHEN topic_chat_creation.uid=excluded.uid THEN topic_chat_creation.request_id ELSE excluded.request_id END,reserved_at=excluded.reserved_at
    WHERE topic_chat_creation.reserved_at<?`,topic,uid,sid(),now,topic,now-120000);
   if(!lease.meta.changes)reject("Alguien ya está creando el grupo. Esperá un momento.",409);
   const lock=await first<{request_id:string}>("SELECT request_id FROM topic_chat_creation WHERE topic=? AND uid=?",topic,uid);
   if(!lock)reject("Volvé a intentar.",409);
   let url:string;
   try{
    url=await createGoogleChatSpace({token:b.accessToken,owner:email,topic,name:group.name,emails:group.emails,requestId:lock.request_id});
   }catch(e){
    // A definitive rejection can be retried immediately; an uncertain transport error keeps the lease briefly.
    if(e instanceof ChatCreationError){
     await run("UPDATE topic_chat_creation SET reserved_at=0 WHERE topic=? AND uid=?",topic,uid);
     reject(e.message,e.status)
    }
    throw e
   }
   const saved=await run(`INSERT INTO topic_connection_links(topic,url,linked_by,linked_at)
    SELECT ?,?,?,? WHERE EXISTS(SELECT 1 FROM topic_connections WHERE topic=? AND uid=? AND consent_version>=1)
    AND NOT EXISTS(SELECT 1 FROM settings WHERE subject=? AND paused=1)
    ON CONFLICT(topic) DO NOTHING`,topic,url,uid,now,topic,uid,"t:"+topic);
   if(!saved.meta.changes)reject("El espacio ya fue creado. Revisá el enlace del grupo.",409);
   await run("DELETE FROM topic_chat_creation WHERE topic=? AND uid=?",topic,uid);
   return null
  }
  if(op==="connect"||op==="disconnect"||op==="linkChat"){
   const topic=field(b.topic,80);
   if(op==="disconnect"){
    await db.batch([prep("UPDATE wishes SET auto_join_email=NULL WHERE uid=? AND shared_topic=?",uid,topic),prep("DELETE FROM topic_connections WHERE topic=? AND uid=?",topic,uid),prep("DELETE FROM topic_connection_links WHERE topic=? AND linked_by NOT LIKE 'managed:%' AND NOT EXISTS(SELECT 1 FROM topic_connections WHERE topic=? AND consent_version>=1)",topic,topic)]);
    return null
   }
   if(op==="linkChat"){
    const url=chatSpaceUrl(b.url);
    if(!url)reject("Pegá el enlace de un espacio de Google Chat.",400);
    const changed=await run(`INSERT INTO topic_connection_links(topic,url,linked_by,linked_at)
      SELECT ?,?,?,? WHERE EXISTS(SELECT 1 FROM topic_connections WHERE topic=? AND uid=? AND consent_version>=1)
        AND NOT EXISTS(SELECT 1 FROM settings WHERE subject=? AND paused=1)
      ON CONFLICT(topic) DO UPDATE SET url=excluded.url,linked_by=excluded.linked_by,linked_at=excluded.linked_at
      WHERE topic_connection_links.linked_by NOT LIKE 'managed:%' AND (topic_connection_links.linked_by=excluded.linked_by OR NOT EXISTS(SELECT 1 FROM topic_connections WHERE topic=excluded.topic AND uid=topic_connection_links.linked_by AND consent_version>=1))`,
     topic,url,uid,now,topic,uid,"t:"+topic);
    if(!changed.meta.changes)reject("Solo quienes participan y administran el enlace pueden cambiarlo.",403);
    return null
   }
   const email=connectionEmail(actor.email);
   if(!email||b.accept!==true||(b.scope!=="all-topic"&&b.scope!=="personal-organizer"&&b.scope!=="personal-organizer-and-mural"))reject("Confirmá que querés compartir tu correo con el grupo del tema.",400);
   const consent=b.scope==="personal-organizer-and-mural"?3:b.scope==="personal-organizer"?2:1;
   const ai=await first<{id:string,name:string}>("SELECT id,name FROM ai_topics WHERE id=?",topic);
   const name=labelFor(topic,ai?[ai]:[]);
   if(!name)reject("Este tema no está disponible.",404);
   // Joining a topic explicitly also saves a wish, but the group's mural consent
   // stays independent from individual wish sharing.
   const available="(EXISTS(SELECT 1 FROM wishes WHERE shared_topic=?) OR EXISTS(SELECT 1 FROM topic_connections WHERE topic=? AND consent_version>=1)) AND NOT EXISTS(SELECT 1 FROM settings WHERE subject=? AND paused=1)";
   const mine=await all<{id:string,body:string,preference:string|null,aiTopic:string|null,sharedTopic:string|null}>("SELECT id,body,preference,ai_topic AS aiTopic,shared_topic AS sharedTopic FROM wishes WHERE uid=?",uid);
   const matching=mine.find(w=>!privateOnly(w.body)&&(w.preference??w.aiTopic??w.sharedTopic??shareableTopic(w))===topic);
   const batch=[];
   if(matching){
    if(!matching.preference&&!matching.aiTopic&&!matching.sharedTopic)batch.push(prep(
     "UPDATE wishes SET preference=? WHERE id=? AND uid=? AND body=? AND preference IS NULL AND ai_topic IS NULL AND shared_topic IS NULL AND "+available,
     topic,matching.id,uid,matching.body,topic,topic,"t:"+topic));
   }else{
    const body=mine.some(w=>w.body.toLowerCase()===name.toLowerCase())?"Avanzar en "+name:name;
    batch.push(prep("INSERT INTO wishes(id,uid,body,created,preference) SELECT ?,?,?,?,? WHERE "+available+
     " AND NOT EXISTS(SELECT 1 FROM wishes WHERE uid=? AND (coalesce(preference,ai_topic,shared_topic)=? OR body=? COLLATE NOCASE))",
     sid(),uid,body,now,topic,topic,topic,"t:"+topic,uid,topic,body));
   }
   batch.push(prep(`INSERT INTO topic_connections(topic,uid,email,cohort,joined_at,consent_version)
    SELECT ?,?,?,1,?,? WHERE ${available}
    AND EXISTS(SELECT 1 FROM wishes WHERE uid=? AND coalesce(preference,ai_topic,shared_topic)=?)
    ON CONFLICT(topic,uid) DO UPDATE SET email=excluded.email,cohort=1,consent_version=MAX(topic_connections.consent_version,excluded.consent_version)`,topic,uid,email,now,consent,topic,topic,"t:"+topic,uid,topic));
   const results=await db.batch(batch);
   const result=results[results.length-1];
   if(!result.meta.changes)reject("El tema ya no está disponible.",409);
   return null
  }
  if(op==="add"||op==="edit"){
   const body=field(b.body,240,3);
   if(op==="edit"){
    const changed=await run("UPDATE wishes SET body=?,preference=NULL,shared_topic=NULL,ai_opt_in=0,ai_topic=NULL,ai_reviewed_at=NULL,auto_join_email=NULL WHERE id=? AND uid=? AND body<>? AND NOT EXISTS(SELECT 1 FROM wishes WHERE uid=? AND id<>? AND body=? COLLATE NOCASE)",body,id,uid,body,uid,id,body);
    if(!changed.meta.changes&&await first("SELECT id FROM wishes WHERE uid=? AND id<>? AND body=? COLLATE NOCASE",uid,id,body))reject("Ya tenés ese deseo guardado.",409);
   }
   else {
    // The composer discloses automatic anonymous topic sharing before the save.
    // The server derives the curated label; never accept a shared topic from the client.
    const topic=b.share===true?shareableTopic({body,preference:null}):null;
    const aiOptIn=b.share===true&&b.aiReview===true&&!privateOnly(body)?1:0;
    // Explicit save-and-join only; derive the verified address server-side.
    const autoJoin=b.share===true&&b.joinGroup==="personal-organizer-and-mural"&&!privateOnly(body)&&(aiOptIn||topic)?connectionEmail(actor.email):null;
    const wishId=sid();
    const inserted=await run("INSERT INTO wishes(id,uid,body,created,shared_topic,ai_opt_in,auto_join_email) SELECT ?,?,?,?,CASE WHEN ? IS NOT NULL AND NOT EXISTS(SELECT 1 FROM settings WHERE subject=? AND paused=1) THEN ? ELSE NULL END,?,? WHERE NOT EXISTS(SELECT 1 FROM wishes WHERE uid=? AND body=? COLLATE NOCASE)",wishId,uid,body,now,topic,topic?"t:"+topic:null,topic,aiOptIn,autoJoin,uid,body);
    if(!inserted.meta.changes)reject("Ya tenés ese deseo guardado.",409);
    if(aiOptIn)await reviewNewWish(wishId,body,now);
   }
   return null
  }
  if(op==="delete"){await run("DELETE FROM wishes WHERE id=? AND uid=?",id,uid);return null}
  if(op==="cancelAi"){await run("UPDATE wishes SET ai_opt_in=0,auto_join_email=NULL WHERE id=? AND uid=?",id,uid);return null}
  if(op==="contribute"){
   const topic=field(b.topic,80);
   const ai=await first<{id:string,name:string}>("SELECT id,name FROM ai_topics WHERE id=?",topic);
   if(b.accept!==true||!labelFor(topic,ai?[ai]:[]))reject("Confirmá el tema que querés aportar.",400);
   const own=await first<{body:string,preference:string|null,aiTopic:string|null}>(
    "SELECT body,preference,ai_topic AS aiTopic FROM wishes WHERE uid=? AND id=?",uid,id);
   if(!own)reject();
   if(privateOnly(own.body)||(own.preference??own.aiTopic??shareableTopic(own))!==topic)reject("El tema cambió. Revisá tu deseo antes de aportar.",409);
   // Reject stale forms and simultaneous edits, including a pause between read and write.
   const change=await run(
    "UPDATE wishes SET shared_topic=? WHERE uid=? AND id=? AND body=? AND preference IS ? AND ai_topic IS ? AND NOT EXISTS(SELECT 1 FROM settings WHERE subject=? AND paused=1)",
    topic,uid,id,own.body,own.preference,own.aiTopic,"t:"+topic);
   if(!change.meta.changes)reject("El tema ya no está disponible. Actualizá tu lista.",409);
   return null
  }
  if(op==="retract"){
   // Withdraw every duplicate for this actor, including temporarily hidden topics.
   const topic=field(b.topic,80);
   await db.batch([prep("UPDATE wishes SET preference=CASE WHEN preference IS NULL AND ai_topic IS NULL THEN shared_topic ELSE preference END,shared_topic=NULL,ai_opt_in=0,auto_join_email=NULL WHERE uid=? AND shared_topic=?",uid,topic),prep("UPDATE topic_connections SET consent_version=2 WHERE uid=? AND topic=? AND consent_version>=3",uid,topic)]);
   return null
  }
  if(op==="setTopic"){
   const topic=field(b.topic,80);
   const own=await first<{body:string}>("SELECT body FROM wishes WHERE id=? AND uid=?",id,uid);
   if(!own)reject();
   if(topic!=="none"&&topic!=="auto"){
    if(privateOnly(own.body)||await paused("t:"+topic))reject();
    if(!defined(topic)&&!await first("SELECT id FROM ai_topics WHERE id=?",topic)){
     const c=await first<{id:string}>("SELECT id FROM circles WHERE topic=?",topic);
     if(!c||await paused("c:"+c.id))reject();
    }
   }
   const preference=topic==="auto"?null:topic;
   await run("UPDATE wishes SET preference=?,shared_topic=NULL,ai_opt_in=0,ai_topic=NULL,auto_join_email=NULL WHERE id=? AND uid=? AND preference IS NOT ?",preference,id,uid,preference);return null
  }
  if(op==="moderate"){
   if(!facilitator)reject();
   if(b.kind==="topic"){
    if(!defined(id)&&!await first("SELECT id FROM ai_topics WHERE id=?",id)&&!await first("SELECT id FROM circles WHERE topic=?",id))reject();
   }else if(b.kind==="circle")await lookup(id);else reject();
   const key=(b.kind==="topic"?"t:":"c:")+id;
   if(typeof b.paused==="boolean")await run("INSERT INTO settings(subject,paused) VALUES(?,?) ON CONFLICT(subject) DO UPDATE SET paused=excluded.paused",key,b.paused?1:0);
   else if(b.kind==="circle")await run("INSERT INTO settings(subject,tip) VALUES(?,?) ON CONFLICT(subject) DO UPDATE SET tip=excluded.tip",key,field(b.tip,160,0,true)||null);
   return null
  }
  if(op==="join"||op==="create"){
   if(b.accept!==true)reject("Para participar, confirmá qué se comparte.",400);
   const alias=field(b.alias,26,3,true);
   if(!/^[\p{L}0-9 \-]+$/u.test(alias))reject("Usá solo letras, números, guiones y espacios en el alias.",400);
   if(op==="create"){
    const key=sid(),title=field(b.title,52,3,true),goal=field(b.goal,160,8,true);
    const topic=b.topic==="new"?"custom-"+key:field(b.topic,80);
    if(b.topic!=="new"&&!defined(topic))reject();
    if(await paused("t:"+topic))reject();
    await db.batch([prep("INSERT INTO circles VALUES(?,?,?,?,?,?)",key,uid,topic,title,goal,now),
     prep("INSERT INTO members VALUES(?,?,?,?)",key,uid,alias,now)]);
    return key
   }
   const c=await lookup(id);
   if(await paused("c:"+id,"t:"+c.topic))reject("Este círculo está en pausa.",409);
   if(await member(id))return id;
   const names=await all<{alias:string}>("SELECT alias FROM members WHERE circle=?",id);
   if(names.some(a=>fold(a.alias)===fold(alias)))reject("Elegí otro alias para que no se repita.",409);
   await run("INSERT INTO members VALUES(?,?,?,?)",id,uid,alias,now);return id
  }
  const c=field(b.circle,80);
  if(!await member(c))reject();
  if(op==="leave"){
   await db.batch([
    prep("DELETE FROM notes WHERE uid=? AND circle=?",uid,c),
    prep("UPDATE steps SET volunteer=NULL WHERE volunteer=? AND circle=?",uid,c),
    prep("UPDATE steps SET author='' WHERE author=? AND circle=?",uid,c),
    prep("DELETE FROM members WHERE uid=? AND circle=?",uid,c),
    prep("UPDATE circles SET owner=coalesce((SELECT uid FROM members WHERE circle=? ORDER BY since LIMIT 1),'') WHERE id=? AND owner=?",c,c,uid),
    prep("DELETE FROM steps WHERE circle=? AND NOT EXISTS(SELECT 1 FROM members WHERE circle=?)",c,c),
    prep("DELETE FROM circles WHERE id=? AND owner=''",c),
    prep("DELETE FROM settings WHERE subject=? AND NOT EXISTS(SELECT 1 FROM circles WHERE id=?)","t:custom-"+c,c)
   ]);return null
  }
  if(op==="note")await run("INSERT INTO notes VALUES(?,?,?,?,?)",sid(),c,uid,field(b.body,260,1,true),now);
  else if(op==="deleteNote")await run("DELETE FROM notes WHERE id=? AND circle=? AND uid=?",id,c,uid);
  else if(op==="step"||op==="editStep"){
   const due=b.due?field(b.due,10,10):null;
   if(due&&(!/^\d{4}-\d\d-\d\d$/.test(due)||!Number.isFinite(Date.parse(due))||new Date(due).toISOString().slice(0,10)!==due))reject("Revisá la fecha.",400);
   const description=field(b.body,160,3,true);
   if(op==="editStep"){
    const result=await run("UPDATE steps SET body=?,due=? WHERE circle=? AND id=? AND done=0 AND (volunteer=? OR (volunteer IS NULL AND author=?))",description,due,c,id,uid,uid);
    if(!result.meta.changes)reject("El paso ya se completó o está a cargo de otra persona.",409);
    return c
   }
   await run("INSERT INTO steps VALUES(?,?,?,?,?,?,0,?)",sid(),c,uid,description,b.volunteer===true?uid:null,due,now)
  }else if(op==="take"||op==="release"||op==="complete"||op==="removeStep"){
   const r=op==="take"?await run("UPDATE steps SET volunteer=? WHERE circle=? AND id=? AND volunteer IS NULL AND done=0",uid,c,id):
    op==="release"?await run("UPDATE steps SET volunteer=NULL WHERE circle=? AND id=? AND volunteer=? AND done=0",c,id,uid):
    op==="removeStep"?await run("DELETE FROM steps WHERE circle=? AND id=? AND author=? AND (volunteer IS NULL OR volunteer=?)",c,id,uid,uid):
    await run("UPDATE steps SET done=? WHERE circle=? AND id=? AND (volunteer=? OR (volunteer IS NULL AND author=?))",b.done===true?1:0,c,id,uid,uid);
   if(!r.meta.changes)reject("Ese paso ya cambió o está a cargo de otra persona.",409)
  }else reject("Acción desconocida.",400);
  return c
 }
 return {snapshot,mutate,room,connections,mural};
}
export type State=Awaited<ReturnType<ReturnType<typeof service>["snapshot"]>>;
export type CircleView=State["circles"][number];
export type Room=Awaited<ReturnType<ReturnType<typeof service>["room"]>>;
