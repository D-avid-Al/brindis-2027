import { test } from "node:test";
import assert from "node:assert/strict";
import { showcaseRequest } from "../lib/showcase.ts";
import type { State } from "../lib/service.ts";
test("Demo local agrupa deseos y no crea círculos", async()=>{
 const a=await showcaseRequest({op:"add",body:"Aprender JavaScript",share:true}).json() as {state:State};
 const b=await showcaseRequest({op:"add",body:"Aprender TypeScript",share:true}).json() as {state:State};
 assert.equal(b.state.wishes.length,a.state.wishes.length+1);
 assert.equal(b.state.totals.find(t=>t.id==="typescript")?.count,1);
 assert.equal(b.state.circles.length,0);
 const c=await showcaseRequest({op:"add",body:"Aprender React",share:false}).json() as {state:State};
 assert.equal(c.state.wishes[0].sharedTopic,null);
 assert.equal(c.state.totals.some(t=>t.id==="frontend"),false);
 assert.equal(showcaseRequest({op:"create"}).status,400);
});
test("Simulación incorpora datos separados sin modificar recuentos ni deseos locales",async()=>{
 const before=await showcaseRequest().json() as {state:State};
 const fixture=[{id:"ai-demo-agents",name:"Agentes de IA",count:9},{id:"typescript",name:"TypeScript",count:4}];
 const mock=await showcaseRequest(undefined,fixture).json() as {state:State};
 assert.equal(mock.state.totals.find(t=>t.id==="ai-demo-agents")?.count,9);
 assert.equal(mock.state.totals.find(t=>t.id==="typescript")?.count,5);
 assert.equal(mock.state.topics.find(t=>t.id==="ai-demo-agents")?.name,"Agentes de IA");
 assert.deepEqual(mock.state.wishes,before.state.wishes);
 const after=await showcaseRequest().json() as {state:State};
 assert.deepEqual(after.state.totals,before.state.totals);
 assert.equal(fixture[1].count,4);
});
test("La demo también impide deseos duplicados",async()=>{
 assert.equal(showcaseRequest({op:"add",body:"Practicar guitarra"}).status,200);
 assert.equal(showcaseRequest({op:"add",body:"  practicar  guitarra"}).status,409);
});

test("Sumarse a un tema de ejemplo incrementa su tamaño una sola vez",async()=>{
 const fixture=[{id:"ai-demo-agents",name:"Agentes de IA",count:9}];
 const join={op:"connect",topic:"ai-demo-agents",accept:true,scope:"personal-organizer-and-mural"};
 for(let i=0;i<2;i++){const data=await showcaseRequest(join,fixture).json() as {state:State};assert.equal(data.state.totals.find(t=>t.id==="ai-demo-agents")?.count,10)}
 const gone=await showcaseRequest({op:"disconnect",topic:"ai-demo-agents"},fixture).json() as {state:State};
 assert.equal(gone.state.totals.find(t=>t.id==="ai-demo-agents")?.count,9);
});

test("Demo guardar y unirme crea grupo sin duplicar aporte",async()=>{
 const data=await showcaseRequest({op:"add",body:"Aprender natacion",share:true,joinGroup:"personal-organizer-and-mural"}).json() as {state:State};
 assert.equal(data.state.connections.find(g=>g.topic==="swim")?.personalOrganizerAccepted,true);
 assert.equal(data.state.totals.find(t=>t.id==="swim")?.count,1);
});
