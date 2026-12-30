import {test} from 'node:test';
import {DatabaseSync,type SQLInputValue} from 'node:sqlite';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {Refused,service} from '../lib/service.ts';
function world(){
 const sqlite=new DatabaseSync(':memory:');
 for(const f of readdirSync('drizzle').filter(x=>x.endsWith('.sql')).sort())sqlite.exec(readFileSync('drizzle/'+f,'utf8'));
 // Test fixture only. Fresh installs have no members or dummy suggestions.
 sqlite.exec("INSERT INTO circles VALUES('cafe','testing','english','Café en inglés','Charlar en inglés',0)");
 const db={prepare(sql:string){
  const q=sqlite.prepare(sql);
  return {bind(...p:SQLInputValue[]){return {async all(){return {results:q.all(...p)}},async first(){return q.get(...p)??null},async run(){return {meta:q.run(...p)}}}}}
 },async batch(arr:{run:()=>Promise<unknown>}[]){sqlite.exec("BEGIN");try{const o=await Promise.all(arr.map(a=>a.run()));sqlite.exec("COMMIT");return o}catch(e){sqlite.exec("ROLLBACK");throw e}}} as unknown as D1Database;
 const actor=(uid:string,facilitator=false)=>service(db,{uid,facilitator});
 return {a:actor("actor-1"),b:actor("actor-2"),f:actor("admin",true),actor,sqlite,db}
}
const join={op:"join",id:"cafe",alias:"Luna",accept:true};
test("El mural no usa la demo ni deseos privados, y vuelve a vacío al retirar el último aporte",async()=>{
 const {db,sqlite,a,b,f}=world();
 const fixtures=()=>sqlite.prepare("SELECT COUNT(*) AS n FROM brindis_mock_wishes").get()?.n;
 const demoSize=fixtures();
 assert.ok(Number(demoSize)>0);
 const expected=async(n:number)=>{
  const counts=n?[{id:"typescript",name:"JavaScript y TypeScript",count:n}]:[];
  assert.deepEqual(await b.mural(),counts);
  assert.deepEqual((await b.snapshot()).totals,counts);
 };
 await expected(0);
 await a.mutate({op:"add",body:"Practicar inglés",share:false});
 await expected(0);
 await a.mutate({op:"add",body:"Aprender TypeScript",share:true});
 await expected(1);
 await a.mutate({op:"add",body:"Mejorar JavaScript",share:true});
 await expected(1);
 const peer=service(db,{uid:"actor-2",facilitator:false,email:"peer@example.test"});
 await peer.mutate({op:"connect",topic:"typescript",accept:true,scope:"personal-organizer-and-mural"});
 await expected(2);
 await f.mutate({op:"moderate",kind:"topic",id:"typescript",paused:true});
 await expected(0);
 await f.mutate({op:"moderate",kind:"topic",id:"typescript",paused:false});
 await expected(2);
 await a.mutate({op:"retract",topic:"typescript"});
 await expected(1);
 await peer.mutate({op:"disconnect",topic:"typescript"});
 await expected(0);
 assert.equal((await a.snapshot()).wishes.length,3);
 assert.equal((await b.snapshot()).wishes.length,1);
 assert.equal((await b.snapshot()).connections.length,0);
 assert.equal(fixtures(),demoSize);
});
test("La actualización del mural no depende de tablas de demostración ni admite etiquetas simuladas",async()=>{
 const {sqlite,a}=world();
 sqlite.exec("DROP TABLE brindis_mock_wishes");
 sqlite.exec("INSERT INTO ai_topics(id,name,why) VALUES('ai-demo-art','Ficción','Muestra')");
 sqlite.exec("INSERT INTO topic_connections(topic,uid,email,cohort,joined_at,consent_version) VALUES('ai-demo-art','mock','mock@example.test',1,1,3)");
 assert.deepEqual(await a.mural(),[]);
 await a.mutate({op:"add",body:"Aprender Python",share:true});
 assert.deepEqual(await a.mural(),[{id:"python",name:"Programar en Python",count:1}]);
});
test('Guardar con aporte automático clasifica y cuenta solo el tema anónimo',async()=>{
 const {a,b}=world();
 await a.mutate({op:"add",body:"Aprender TypeScript",share:true});
 await a.mutate({op:"add",body:"Mejorar JavaScript",share:true});
 assert.equal((await a.snapshot()).wishes.filter(w=>w.sharedTopic==="typescript").length,2);
 const other=await b.snapshot();
 assert.equal(other.wishes.length,0);
 assert.equal(other.totals.find(t=>t.id==="typescript")?.count,1);
 assert.ok(!JSON.stringify(other).includes("Aprender TypeScript"));
 await b.mutate({op:"add",body:"Aprender JavaScript",share:false});
 assert.equal((await b.snapshot()).totals.find(t=>t.id==="typescript")?.count,1);
 await b.mutate({op:"add",body:"Aprender TypeScript con a@b.com",share:true,topic:"typescript"});
 assert.equal((await b.snapshot()).wishes[0].sharedTopic,null);
 await b.mutate({op:"add",body:"Aprender React",share:true});
 assert.equal((await a.snapshot()).totals.find(t=>t.id==="frontend")?.count,1);
 await b.mutate({op:"add",body:"Aprender TypeScript y Python",share:true});
 assert.equal((await b.snapshot()).wishes[0].sharedTopic,null);
});
test('Revisión IA requiere permiso, permite cancelar y publica solo categoría generada',async()=>{
 const {a,b,sqlite}=world();
 await a.mutate({op:"add",body:"Aprender a arreglar relojes mecánicos",share:true,aiReview:true});
 let wish=(await a.snapshot()).wishes[0];
 assert.equal(wish.aiPending,true);
 await a.mutate({op:"cancelAi",id:wish.id});
 assert.equal((await a.snapshot()).wishes[0].aiPending,false);
 await a.mutate({op:"add",body:"Restaurar relojes mecánicos",share:true,aiReview:true});
 wish=(await a.snapshot()).wishes[0];
 const topic="ai-relojes";
 sqlite.prepare("INSERT INTO ai_topics(id,name,why) VALUES(?,?,?)").run(topic,"Relojería","aprender relojería");
 sqlite.prepare("UPDATE wishes SET ai_topic=?, shared_topic=?, ai_reviewed_at=1 WHERE id=? AND ai_opt_in=1 AND ai_reviewed_at IS NULL").run(topic,topic,wish.id);
 const mine=await a.snapshot();
 assert.equal(mine.wishes[0].topic,topic);
 assert.equal(mine.wishes[0].aiPending,false);
 const other=await b.snapshot();
 assert.deepEqual(other.totals.find(t=>t.id===topic),{id:topic,name:"Relojería",count:1});
 assert.ok(!JSON.stringify(other).includes("Restaurar relojes mecánicos"));
 await a.mutate({op:"retract",topic});
 assert.equal((await b.snapshot()).totals.some(t=>t.id===topic),false);
 await a.mutate({op:"add",body:"Tengo ansiedad",share:true,aiReview:true});
 assert.equal((await a.snapshot()).wishes[0].aiPending,false);
});
test('La lista es privada incluso para quien facilita. El cliente no elige al dueño',async()=>{
 const {a,b,f,actor}=world();
 assert.throws(()=>actor(""),Refused);
 for(const body of ['Hablar inglés con confianza','Más fluidez en calls en inglés','Cultivar tomates en el balcón'])await a.mutate({op:"add",body,uid:"actor-2"});
 const view=await a.snapshot();
 assert.equal(view.wishes.length,3);
 assert.equal(view.wishes.filter(w=>w.topic==="english").length,2);
 assert.equal(view.wishes.filter(w=>w.topic==="garden").length,1);
 assert.ok(!view.circles.some(c=>c.alias));
 const id=view.wishes[0].id;
 for(const other of [b,f]){
  assert.equal((await other.snapshot()).wishes.length,0);
  await other.mutate({op:'delete',id});await other.mutate({op:'edit',id,body:'Secreto'});
  assert.equal((await a.snapshot()).wishes[0].body,view.wishes[0].body);
  await assert.rejects(()=>other.room("cafe"),Refused)
 }
 await a.mutate({op:'edit',id,body:'Quiero ser feliz'});assert.equal((await a.snapshot()).wishes[0].topic,null);
 await a.mutate({op:'delete',id});assert.equal((await a.snapshot()).wishes.length,2)
});
test('Aceptar, sumar un paso, completarlo y releerlo sin filtrar mensajes ni identidades',async()=>{
 const {a,b,f,actor}=world();
 await assert.rejects(()=>a.mutate({...join,accept:false}),Refused);
 await assert.rejects(()=>a.mutate({...join,alias:"a@b.com"}),Refused);
 await a.mutate(join);
 await a.mutate({op:'step',circle:'cafe',body:'Presentarnos',volunteer:true,due:'2027-01-06'});
 await a.mutate({op:'note',circle:'cafe',body:'El jueves a las 11'});
 const id=(await a.room('cafe')).steps[0].id;
 await assert.rejects(()=>b.room('cafe'),Refused);
 await assert.rejects(()=>f.room('cafe'),Refused);
 assert.ok(!JSON.stringify(await f.snapshot()).includes("Presentarnos"));
 await b.mutate({...join,alias:"Sol"});
 assert.equal((await b.room("cafe")).notes.length,1);
 assert.ok(!JSON.stringify(await b.room("cafe")).includes("actor-1"));
 const mark={op:'complete',circle:'cafe',id,done:true};
 await assert.rejects(()=>b.mutate(mark),Refused);
 await a.mutate(mark);assert.equal((await actor("actor-1").room("cafe")).steps[0].done,1);
 await a.mutate({op:'leave',circle:'cafe'});await assert.rejects(()=>a.room('cafe'),Refused);
 assert.equal((await b.room('cafe')).notes.length,0);assert.equal((await b.room('cafe')).steps[0].alias,null);
});
test('Facilitación agregada y pausa real',async()=>{
 const {a,b,f}=world();
 const mod={op:"moderate",kind:"circle",id:"cafe",paused:true};
 await a.mutate(join);await assert.rejects(()=>a.mutate(mod),Refused);
 await f.mutate(mod);await assert.rejects(()=>b.mutate({...join,alias:"Sol"}),Refused);
 await f.mutate({...mod,paused:false});await b.mutate({...join,alias:"Sol"});
 await f.mutate({op:"moderate",kind:"circle",id:"cafe",tip:"Prueben una llamada corta"});
 assert.equal((await a.snapshot()).circles.find(c=>c.id==="cafe")?.tip,"Prueben una llamada corta");
});
test('Nuevo círculo, categoría voluntaria y salida',async()=>{
 const {a,b}=world();
 const create={op:"create",title:"Telar de mesa",goal:"Tejer una pieza juntos",alias:"Lluvia",topic:"new"};
 await assert.rejects(()=>a.mutate(create),Refused);
 const id=await a.mutate({...create,accept:true});
 assert.ok(id);assert.equal((await b.snapshot()).circles[0].alias,null);
 await b.mutate({...join,id});await a.mutate({op:"leave",circle:id});
 assert.ok((await b.snapshot()).circles[0].owner);await b.mutate({op:"leave",circle:id});
 assert.ok(!(await a.snapshot()).circles.some(c=>c.id===id))
});

test("Una actividad nueva necesita evidencia suficiente y sólo forma grupos dentro de la lista propia",async()=>{
 const {a,b,f}=world();
 await a.mutate({op:"add",body:"Hacer velas de soja"});
 await b.mutate({op:"add",body:"Fabricar velas de soja en casa"});
 assert.equal((await a.snapshot()).wishes[0].topic,null);
 await a.mutate({op:"add",body:"Me gustaría fabricar velas de soja en casa"});
 await a.mutate({op:"add",body:"Comprar velas de soja en casa"});
 const view=await a.snapshot();
 assert.equal(view.wishes[0].topic,null);
 assert.equal(view.wishes[1].topic,view.wishes[2].topic);
 assert.ok(view.wishes[1].topic?.startsWith("private-"));
 for(const s of [b,f])assert.ok(!(await s.snapshot()).topics.some(t=>t.id.startsWith("private-")));
 const id=await a.mutate({op:"create",title:"Velas de soja",goal:"Crear velas de soja para el verano",alias:"Menta",topic:"new",accept:true});
 assert.equal((await b.snapshot()).wishes[0].topic,"custom-"+id);
 await f.mutate({op:"moderate",id,kind:"circle",paused:true});
 const paused=await b.snapshot();
 assert.equal(paused.wishes[0].topic,null);assert.ok(!paused.topics.some(t=>t.id==="custom-"+id));
 await a.mutate({op:"delete",id:view.wishes[1].id});
 assert.ok(!(await a.snapshot()).topics.some(t=>t.id.startsWith("private-")));
});
test("Una actividad en disputa o una intención negada queda sin asignar",async()=>{
 const {a}=world();
 for(const body of ["No quiero fabricar velas de soja","Crear velas de soja o tejer tapices","Comprar una maceta para tomates","Mejorar mis conocimientos","Quiero cocinar con tomates"])await a.mutate({op:"add",body});
 assert.ok((await a.snapshot()).wishes.every(w=>!w.topic));
});

test("Reprogramar un paso conserva responsable y permisos del círculo",async()=>{
 const {a,b,actor}=world();
 await a.mutate(join);
 await a.mutate({op:"step",circle:"cafe",body:"Elegir horario",due:"2027-01-06"});
 const {id}= (await a.room("cafe")).steps[0];
 const change={op:"editStep",circle:"cafe",id,body:"Reservar un horario",due:"2027-01-09"};
 await assert.rejects(()=>b.mutate(change),Refused);
 await b.mutate({...join,alias:"Sol"});
 await assert.rejects(()=>b.mutate(change),Refused);
 assert.equal(await a.mutate(change),"cafe");
 assert.equal((await b.room("cafe")).steps[0].due,"2027-01-09");
 await b.mutate({op:"take",circle:"cafe",id});
 await assert.rejects(()=>a.mutate(change),Refused);
 await assert.rejects(()=>b.mutate({...change,due:"2027-02-30"}),Refused);
 await b.mutate({...change,due:""});
 const saved=(await actor("actor-2").room("cafe")).steps[0];
 assert.equal(saved.due,null);assert.equal(saved.body,change.body);assert.equal(saved.responsible,1);
 await b.mutate({op:"complete",circle:"cafe",id,done:true});
 await assert.rejects(()=>b.mutate(change),Refused);
});

// Shared spaces have no member cap. Older consent never widens silently.
test("Grupo único por tema, enlace protegido y consentimiento actualizado",async()=>{
 const {actor,sqlite,db}=world();
 const users=Array.from({length:9},(_,i)=>service(db,{uid:"contact-"+i,facilitator:false,email:"test"+i+"@example.com"}));
 const outsider=actor("outsider",true);
 await users[0].mutate({op:"add",body:"Aprender TypeScript",share:true});
 const join={op:"connect",topic:"typescript",accept:true,scope:"all-topic"};
 sqlite.prepare("INSERT INTO topic_connections(topic,uid,email,cohort,joined_at) VALUES(?,?,?,?,?)").run("typescript","contact-8","test8@example.com",3,1);
 await assert.rejects(users[0].mutate({...join,accept:false}),Refused);
 await assert.rejects(users[0].mutate({...join,scope:"old"}),Refused);
 await assert.rejects(outsider.mutate({...join,email:"spoof@example.com"}),Refused);
 await assert.rejects(users[0].mutate({...join,topic:"garden"}),Refused);
 await users[0].mutate({...join,email:"spoof@example.com"});
 assert.deepEqual((await users[0].connections())[0].emails,[]);
 assert.deepEqual(await users[8].connections(),[]);
 assert.deepEqual(await outsider.connections(),[]);
 for(const user of users.slice(1,8))await user.mutate(join);
 assert.equal((await users[0].connections())[0].count,8);
 await users[8].mutate(join);
 const first=(await users[0].connections())[0],ninth=(await users[8].connections())[0];
 assert.equal(first.count,9);assert.equal(first.emails.length,8);assert.equal(ninth.cohort,1);assert.equal(ninth.count,9);
 assert.ok(!JSON.stringify(await outsider.snapshot()).includes("@example.com"));
 const link={op:"linkChat",topic:"typescript",url:"https://chat.google.com/room/AAAAgroup123"};
 await assert.rejects(outsider.mutate(link),Refused);
 await assert.rejects(users[0].mutate({...link,url:"https://example.com/room/AAAAgroup123"}),Refused);
 await users[0].mutate(link);
 assert.equal((await users[8].connections())[0].chatUrl,link.url);
 assert.equal((await users[8].connections())[0].canEditLink,false);
 await assert.rejects(users[8].mutate({...link,url:"https://chat.google.com/room/AAAAother123"}),Refused);
 await users[1].mutate({op:"disconnect",topic:"typescript"});
 assert.ok(!(await users[0].connections())[0].emails.includes("test1@example.com"));
 assert.deepEqual(await users[1].connections(),[]);
 await outsider.mutate({op:"moderate",kind:"topic",id:"typescript",paused:true});
 const paused=(await users[0].connections())[0];
 assert.equal(paused.active,false);assert.deepEqual(paused.emails,[]);assert.equal(paused.chatUrl,null);
});

test("La creación automática guarda un único enlace, no abre un espacio por cada integrante",async()=>{
 const {db}=world();
 const user=service(db,{uid:"auto-user",email:"owner@example.com",facilitator:false},{allowAutomaticChat:true});
 const peer=service(db,{uid:"auto-peer",email:"peer@example.com",facilitator:false},{allowAutomaticChat:true});
 await user.mutate({op:"add",body:"Aprender TypeScript",share:true});
 const join={op:"connect",topic:"typescript",accept:true,scope:"all-topic"};
 await user.mutate(join);await peer.mutate(join);
 const original=globalThis.fetch;let calls=0;
 globalThis.fetch=async(url:RequestInfo|URL,init?:RequestInit)=>{
  calls++;
  if(String(url).includes("userinfo"))return Response.json({email:"owner@example.com",email_verified:true});
  assert.equal(String(url),"https://chat.googleapis.com/v1/spaces:setup");
  const body=JSON.parse(String(init?.body));assert.deepEqual(body.memberships,[{member:{name:"users/peer@example.com",type:"HUMAN"}}]);
  return Response.json({name:"spaces/AAAAtest456"});
 };
 try{
  await user.mutate({op:"createGoogleChat",topic:"typescript",accessToken:"ya29.ABCDEFGHIJKLMNOPQRSTUVWXYZ"});
  assert.equal((await peer.connections())[0].chatUrl,"https://chat.google.com/room/AAAAtest456");
  await peer.mutate({op:"createGoogleChat",topic:"typescript",accessToken:"ya29.ABCDEFGHIJKLMNOPQRSTUVWXYZ"});
  assert.equal(calls,2);
 }finally{globalThis.fetch=original}
});
test("IA generativa al guardar suma el tema y conserva deseo privado si falla",async()=>{
 const {db,sqlite,b}=world();
 let calls=0;
 const a=service(db,{uid:"new-user",facilitator:false},{reviewWish:async(body)=>{
  calls++;
  if(body.includes("fotografía"))return {topicId:"photo"};
  if(body.includes("relojes"))return {name:"Relojería"};
  throw Error("simulated outage");
 }});
 await a.mutate({op:"add",body:"Practicar fotografía de retratos",share:true,aiReview:true});
 assert.equal((await a.snapshot()).wishes[0].aiPending,false);
 assert.equal((await b.snapshot()).totals.find(t=>t.id==="photo")?.count,1);
 await a.mutate({op:"add",body:"Restaurar relojes mecánicos",share:true,aiReview:true});
 const known=(await b.snapshot()).totals.find(t=>t.name==="Relojería");
 assert.ok(known && known.count===1);
 assert.ok(!JSON.stringify(await b.snapshot()).includes("Restaurar relojes mecánicos"));
 await a.mutate({op:"add",body:"Aprender a tejer",share:true,aiReview:true});
 assert.ok((await a.snapshot()).wishes.some(w=>w.body==="Aprender a tejer"&&w.aiPending));
 await a.mutate({op:"add",body:"Solo para mí",share:false,aiReview:true});
 await a.mutate({op:"add",body:"Mi diagnóstico",share:true,aiReview:true});
 assert.equal(calls,3);
 assert.equal(sqlite.prepare("SELECT COUNT(*) AS n FROM wishes WHERE uid=?").get("new-user")?.n,5);
});
test("IA al guardar no sobreescribe una revocación durante la inferencia",async()=>{
 const {db,sqlite}=world();
 const a=service(db,{uid:"new-user",facilitator:false},{reviewWish:async()=>{
  sqlite.prepare("UPDATE wishes SET ai_opt_in=0 WHERE uid=?").run("new-user");
  return {name:"Relojería"};
 }});
 await a.mutate({op:"add",body:"Arreglar relojes",share:true,aiReview:true});
 assert.equal((await a.snapshot()).wishes[0].sharedTopic,null);
 assert.equal(sqlite.prepare("SELECT COUNT(*) AS n FROM ai_topics").get()?.n,0);
});
test("El organizador puede crear chat sin permisos de facilitación y los demás no", async()=>{
 const {db}=world();
 const a=service(db,{uid:"organizer",email:"organizer@example.com",facilitator:false},{allowAutomaticChat:true});
 const b=service(db,{uid:"participant",email:"participant@example.com",facilitator:false});
 assert.equal((await a.snapshot()).facilitator,false);
 assert.equal((await a.snapshot()).canAutoCreateChat,true);
 assert.equal((await b.snapshot()).canAutoCreateChat,false);
 await assert.rejects(()=>b.mutate({op:"createGoogleChat",topic:"typescript",accessToken:"fake"}),Refused);
});
test("Organizador: crea un solo espacio por tema, solo invitados que aceptaron",async()=>{
 const {db,sqlite}=world();
 const {chatQueue,organizeChat}=await import("../lib/chat-organizer.ts");
 const a=service(db,{uid:"member-a",email:"a@example.com",facilitator:false});
 const b=service(db,{uid:"member-b",email:"b@example.com",facilitator:false});
 await a.mutate({op:"add",body:"Aprender TypeScript",share:true});
 const join={op:"connect",topic:"typescript",accept:true,scope:"all-topic"};
 await a.mutate(join);
 assert.deepEqual((await chatQueue(db)).map(x=>x.count),[1]);
 await b.mutate(join);
 sqlite.prepare("INSERT INTO topic_connections(topic,uid,email,cohort,joined_at,consent_version) VALUES(?,?,?,?,?,0)").run("typescript","old","old@example.com",1,1);
 assert.deepEqual((await chatQueue(db)).map(x=>x.count),[2]);
 const original=globalThis.fetch;let createCalls=0;
 globalThis.fetch=async(url,init)=>{
  if(String(url).includes("userinfo"))return Response.json({email:"organizer@example.com",email_verified:true});
  createCalls++;
  const data=JSON.parse(String(init?.body));
  assert.deepEqual(data.memberships.map((m:{member:{name:string}})=>m.member.name),["users/a@example.com","users/b@example.com"]);
  assert.equal(data.space.externalUserAllowed,false);
  return Response.json({name:"spaces/AAAOrganized"});
 };
 try{
  const args={uid:"organizer",email:"organizer@example.com",token:"ya29.ABCDEFGHIJKLMNOPQRSTUVWXYZ",topic:"typescript"};
  const result=await organizeChat(db,args);assert.equal(result.state,"created");
  assert.equal((await a.connections())[0].chatUrl,"https://chat.google.com/room/AAAOrganized");
  assert.equal((await b.connections())[0].canEditLink,false);
  await assert.rejects(()=>a.mutate({op:"linkChat",topic:"typescript",url:"https://chat.google.com/room/AAAOther"}),Refused);
  await organizeChat(db,args);assert.equal(createCalls,1);
  assert.deepEqual(await chatQueue(db),[]);
 }finally{globalThis.fetch=original}
});

test("Organizador: crea espacio desde el primer integrante y conserva el mismo enlace",async()=>{
 const {db}=world();
 const {chatQueue,organizeChat}=await import("../lib/chat-organizer.ts");
 const a=service(db,{uid:"member-a",email:"a@example.com",facilitator:false});
 const b=service(db,{uid:"member-b",email:"b@example.com",facilitator:false});
 const join={op:"connect",topic:"typescript",accept:true,scope:"all-topic"};
 assert.deepEqual(await chatQueue(db),[]);
 await a.mutate({op:"add",body:"Aprender TypeScript",share:true});
 await a.mutate(join);
 assert.deepEqual((await chatQueue(db)).map(x=>x.count),[1]);
 const original=globalThis.fetch;let calls=0;
 globalThis.fetch=async(url,init)=>{
  if(String(url).includes("userinfo"))return Response.json({email:"organizer@example.com",email_verified:true});
  calls++;
  assert.equal(String(url),"https://chat.googleapis.com/v1/spaces:setup");
  assert.deepEqual(JSON.parse(String(init?.body)).memberships,[{member:{name:"users/a@example.com",type:"HUMAN"}}]);
  return Response.json({name:"spaces/AAASingleMember"});
 };
 try{
  const args={uid:"organizer",email:"organizer@example.com",token:"ya29.ABCDEFGHIJKLMNOPQRSTUVWXYZ",topic:"typescript"};
  const r=await organizeChat(db,args);assert.equal(r.state,"created");
  assert.equal((await a.connections())[0].chatUrl,"https://chat.google.com/room/AAASingleMember");
  await b.mutate(join);
  assert.equal((await b.connections())[0].chatUrl,"https://chat.google.com/room/AAASingleMember");
  assert.deepEqual(await chatQueue(db),[]);
  assert.equal((await organizeChat(db,args)).state,"skipped");
  assert.equal(calls,1);
 }finally{globalThis.fetch=original}
});

test("El primer integrante puede guardar un enlace manual y el organizador no lo duplica",async()=>{
 const {db}=world();
 const {chatQueue}=await import("../lib/chat-organizer.ts");
 const a=service(db,{uid:"first",email:"first@example.com",facilitator:false});
 const b=service(db,{uid:"second",email:"second@example.com",facilitator:false});
 const join={op:"connect",topic:"typescript",accept:true,scope:"all-topic"};
 await a.mutate({op:"add",body:"Aprender TypeScript",share:true});
 await a.mutate(join);
 assert.equal((await a.connections())[0].canEditLink,true);
 await a.mutate({op:"linkChat",topic:"typescript",url:"https://chat.google.com/room/AAAmanual"});
 assert.deepEqual(await chatQueue(db),[]);
 await b.mutate(join);
 assert.equal((await b.connections())[0].chatUrl,"https://chat.google.com/room/AAAmanual");
 assert.equal((await b.connections())[0].canEditLink,false);
});

test("Organizador personal: solo invita a quienes autorizaron la cuenta personal",async()=>{
 const {db}=world();
 const {chatQueue,organizeChat}=await import("../lib/chat-organizer.ts");
 const a=service(db,{uid:"old-participant",email:"old@example.com",facilitator:false});
 const b=service(db,{uid:"new-participant",email:"new@example.com",facilitator:false});
 await a.mutate({op:"add",body:"Aprender TypeScript",share:true});
 const join={op:"connect",topic:"typescript",accept:true,scope:"all-topic"};
 await a.mutate(join);
 assert.equal((await a.connections())[0].personalOrganizerAccepted,false);
 assert.deepEqual(await chatQueue(db,2),[]);
 await b.mutate({...join,scope:"personal-organizer"});
 assert.equal((await b.connections())[0].personalOrganizerAccepted,true);
 assert.equal((await a.connections())[0].count,2);
 assert.deepEqual((await chatQueue(db,2)).map(x=>x.count),[1]);
 const original=globalThis.fetch;let calls=0;
 globalThis.fetch=async(url,init)=>{
  if(String(url).includes("userinfo"))return Response.json({email:"organizer@gmail.com",email_verified:true});
  calls++;const body=JSON.parse(String(init?.body));
  assert.equal(body.space.externalUserAllowed,undefined);
  assert.deepEqual(body.memberships,[{member:{name:"users/new@example.com",type:"HUMAN"}}]);
  return Response.json({name:"spaces/AAAConsumer"});
 };
 try{
  const args={uid:"organizer",email:"organizer@gmail.com",token:"ya29.ABCDEFGHIJKLMNOPQRSTUVWXYZ",topic:"typescript",consumerAccount:true};
  assert.equal((await organizeChat(db,args)).state,"created");
  assert.equal(calls,1);assert.deepEqual(await chatQueue(db,2),[]);
  await a.mutate({...join,scope:"personal-organizer"});
  assert.equal((await a.connections())[0].personalOrganizerAccepted,true);
  assert.equal((await a.connections())[0].chatUrl,"https://chat.google.com/room/AAAConsumer");
 }finally{globalThis.fetch=original}
});

test("Unirse cuenta como un deseo del tema, sin duplicar y salir retira solo ese aporte",async()=>{
 const {db}=world();
 const a=service(db,{uid:"one",email:"one@example.com",facilitator:false});
 const b=service(db,{uid:"two",email:"two@example.com",facilitator:false});
 const c=service(db,{uid:"three",email:"three@example.com",facilitator:false});
 await a.mutate({op:"add",body:"Aprender TypeScript",share:true});
 const join={op:"connect",topic:"typescript",accept:true,scope:"personal-organizer-and-mural"};
 const count=async()=>(await a.snapshot()).totals.find(x=>x.id==="typescript")?.count??0;
 assert.equal(await count(),1);
 await a.mutate(join);assert.equal(await count(),1);
 await b.mutate(join);assert.equal(await count(),2);
 await b.mutate(join);assert.equal(await count(),2);
 await c.mutate({...join,scope:"personal-organizer"});assert.equal(await count(),2);
 await c.mutate(join);assert.equal(await count(),3);
 await b.mutate({op:"disconnect",topic:"typescript"});assert.equal(await count(),2);
 await a.mutate({op:"disconnect",topic:"typescript"});assert.equal(await count(),2);
 const wish=(await a.snapshot()).wishes[0];await a.mutate({op:"delete",id:wish.id});assert.equal(await count(),1);
 await b.mutate(join);assert.equal(await count(),2);
 await b.mutate({op:"retract",topic:"typescript"});assert.equal(await count(),1);
 assert.equal((await b.connections())[0].muralInterestAccepted,false);
});

test("Five separate verified test accounts: save and join automatically; shared wish counts once",async()=>{
 const {db,sqlite}=world();
 const {generateKeyPair,SignJWT}=await import("jose");
 const {verifyFirebaseIdentity}=await import("../lib/firebase-identity.ts");
 const {chatQueue}=await import("../lib/chat-organizer.ts");
 const keys=await generateKeyPair("RS256"),project="brindis-test-isolated",now=Math.floor(Date.now()/1000);
 const login=async(sub:string,verified=true,provider="google.com")=>{
  const email=sub+"@example.test";
  const token=await new SignJWT({sub,email,email_verified:verified,auth_time:now-1,firebase:{sign_in_provider:provider}})
   .setProtectedHeader({alg:"RS256"}).setIssuer("https://securetoken.google.com/"+project).setAudience(project).setIssuedAt(now).setExpirationTime(now+600).sign(keys.privateKey);
  const identity=await verifyFirebaseIdentity("Bearer "+token,project,async()=>keys.publicKey);
  return identity?service(db,{uid:identity.userId,email:identity.email,facilitator:false}):null;
 };
 const [a,b,c,d,e]=await Promise.all(["alpha","beta","gamma","delta","epsilon"].map((u,i)=>login(u,true,i%2?"password":"google.com")));
 assert.ok(a&&b&&c&&d&&e);
 assert.equal(await login("unverified",false),null);
 const save={op:"add",share:true,joinGroup:"personal-organizer-and-mural"};
 await a.mutate({...save,body:"Aprender TypeScript",email:"forged@example.test"});
 await b.mutate({...save,body:"Mejorar JavaScript"});
 assert.equal((await a.connections())[0].count,2);
 assert.deepEqual((await a.connections())[0].emails,["beta@example.test"]);
 assert.deepEqual((await b.connections())[0].emails,["alpha@example.test"]);
 await a.mutate({...save,body:"Aprender JavaScript"});
 assert.equal((await a.snapshot()).totals.find(t=>t.id==="typescript")?.count,2);
 await assert.rejects(a.mutate({...save,body:"Aprender JavaScript"}),Refused);
 await c.mutate({op:"add",body:"Mejorar TypeScript",share:true});
 assert.equal((await c.connections()).length,0);
 const other=await c.snapshot();
 assert.equal(other.totals.find(t=>t.id==="typescript")?.count,3);
 for(const f of ["alpha@example.test","beta@example.test","Aprender TypeScript","Mejorar JavaScript","forged@example.test"])assert.ok(!JSON.stringify(other).includes(f));
 await d.mutate({...save,body:"Aprender React",share:false});
 assert.equal((await d.connections()).length,0);
 await e.mutate({...save,body:"Aprender a reparar relojes",aiReview:true});
 const pending=(await e.snapshot()).wishes[0];assert.ok(pending.aiPending);
 assert.equal((await e.connections()).length,0);
 sqlite.prepare("INSERT INTO ai_topics(id,name,why) VALUES(?,?,?)").run("ai-relojes","Relojeria","aprender");
 sqlite.prepare("UPDATE wishes SET ai_topic=?,shared_topic=?,ai_reviewed_at=? WHERE id=?").run("ai-relojes","ai-relojes",Date.now(),pending.id);
 assert.equal((await e.connections())[0].topic,"ai-relojes");
 assert.equal((await e.snapshot()).totals.find(t=>t.id==="ai-relojes")?.count,1);
 assert.deepEqual((await chatQueue(db,2)).map(x=>[x.topic,x.count]),[["ai-relojes",1],["typescript",2]]);
 await a.mutate({op:"linkChat",topic:"typescript",url:"https://chat.google.com/room/AutoJoinTest"});
 assert.equal((await b.connections())[0].chatUrl,"https://chat.google.com/room/AutoJoinTest");
 assert.equal((await c.connections()).length,0);
 assert.equal((await a.snapshot()).wishes.length,2);
 await b.mutate({op:"disconnect",topic:"typescript"});
 assert.equal((await b.connections()).length,0);
 assert.equal((await a.connections())[0].count,1);
 assert.equal((await a.snapshot()).totals.find(t=>t.id==="typescript")?.count,3);
});

test("Automatic join respects deferred AI review, cancellation, sensitive wish and paused category",async()=>{
 const {db,sqlite,f}=world();
 const a=service(db,{uid:"deferred",email:"deferred@example.test",facilitator:false});
 const save={op:"add",share:true,aiReview:true,joinGroup:"personal-organizer-and-mural"};
 await a.mutate({...save,body:"Aprender TypeScript"});
 const pending=(await a.snapshot()).wishes[0];assert.ok(pending.aiPending);
 assert.equal((await a.connections()).length,0);
 await a.mutate({op:"cancelAi",id:pending.id});
 sqlite.prepare("UPDATE wishes SET ai_topic=?,shared_topic=?,ai_reviewed_at=? WHERE id=?").run("typescript","typescript",Date.now(),pending.id);
 assert.equal((await a.connections()).length,0);
 await a.mutate({...save,body:"Aprender TypeScript con a@b.com"});
 assert.equal((await a.connections()).length,0);
 await f.mutate({op:"moderate",kind:"topic",id:"frontend",paused:true});
 await a.mutate({...save,aiReview:false,body:"Aprender React"});
 assert.equal((await a.connections()).length,0);
 assert.equal(sqlite.prepare("SELECT COUNT(*) AS n FROM wishes WHERE auto_join_email IS NOT NULL").get()?.n,0);
});

test("Una conexión requiere un deseo del mismo tema; salir no elimina el deseo",async()=>{
 const {db}=world();
 const a=service(db,{uid:"owner",email:"owner@example.test",facilitator:false});
 const b=service(db,{uid:"participant",email:"participant@example.test",facilitator:false});
 await a.mutate({op:"add",body:"Aprender TypeScript",share:true});
 const join={op:"connect",topic:"typescript",accept:true,scope:"personal-organizer-and-mural"};
 await b.mutate(join);
 await b.mutate(join);
 let state=await b.snapshot();
 assert.equal(state.wishes.length,1);
 assert.equal(state.wishes[0].topic,"typescript");
 assert.equal(state.connections.length,1);
 await b.mutate({op:"disconnect",topic:"typescript"});
 state=await b.snapshot();
 assert.equal(state.wishes.length,1);
 assert.equal(state.connections.length,0);
 await b.mutate(join);
 await b.mutate({op:"add",body:"Mejorar JavaScript",share:true});
 state=await b.snapshot();
 assert.equal(state.wishes.length,2);
 for(const item of state.wishes.slice(0,1))await b.mutate({op:"delete",id:item.id});
 state=await b.snapshot();
 assert.equal(state.connections.length,1);
 await b.mutate({op:"delete",id:state.wishes[0].id});
 state=await b.snapshot();
 assert.equal(state.wishes.length,0);
 assert.equal(state.connections.length,0);
 await b.mutate({op:"add",body:"Practicar TypeScript",share:false});
 await b.mutate(join);
 state=await b.snapshot();
 assert.equal(state.wishes.length,1);
 await b.mutate({op:"edit",id:state.wishes[0].id,body:"Aprender a cocinar"});
 assert.equal((await b.snapshot()).connections.length,0);
});
