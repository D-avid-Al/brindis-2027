import {test} from "node:test";
import assert from "node:assert/strict";
import {catalog} from "../lib/afinidad.ts";
import {createWorkersAiReviewer, validatedDecision} from "../lib/workers-ai.ts";

test("Workers AI sends only the anonymous wish and catalog and accepts a known topic", async () => {
  const requester: typeof fetch = async (_url, options) => {
    const body = JSON.parse(String(options?.body));
    const user = JSON.parse(body.messages[1].content);
    assert.deepEqual(Object.keys(user), ["wish","topics"]);
    assert.equal(user.wish,"Me gustaría aprender a desarrollar APIs");
    assert.ok(user.topics.some((t:{id:string})=>t.id==="backend"));
    return Response.json({success:true,result:{response:{topicId:"backend",name:null}}});
  };
  assert.deepEqual(await createWorkersAiReviewer("a".repeat(32),"test-token",requester)("Me gustaría aprender a desarrollar APIs",catalog),{topicId:"backend"});
});
test("AI output must be known or a neutral generic label; private text never leaves", async () => {
  assert.deepEqual(validatedDecision({topicId:null,name:"Relojería"},"Restaurar relojes mecánicos",catalog),{name:"Relojería"});
  assert.deepEqual(validatedDecision({topicId:null,name:"Programación"},"Escribir código",catalog),{topicId:"programming"});
  assert.deepEqual(validatedDecision({topicId:null,name:"Salud mental"},"Tema",catalog),{topicId:null});
  assert.deepEqual(validatedDecision({topicId:null,name:"Mi frase literal"},"Mi frase literal",catalog),{topicId:null});
  assert.throws(()=>validatedDecision({topicId:"fake",name:null},"Estudiar",catalog));
  const reviewer=createWorkersAiReviewer("a".repeat(32),"test-token",async()=>{throw Error("must not call provider")});
  assert.deepEqual(await reviewer("Mi correo es yo@example.org",catalog),{topicId:null});
});

test("Las competencias de equipo no se fuerzan a un tema técnico",async()=>{
 assert.deepEqual(validatedDecision({topicId:"frontend",name:null},"Comunicacion efectiva",catalog),{topicId:"communication"});
 assert.deepEqual(validatedDecision({topicId:"frontend",name:null},"Mejorar el trabajo en equipo",catalog),{topicId:"collaboration"});
 assert.deepEqual(validatedDecision({topicId:"frontend",name:null},"Aprender liderazgo",catalog),{topicId:"leadership"});
 assert.throws(()=>validatedDecision({topicId:"frontend",name:null},"Quiero desarrollar mi pensamiento estratégico",catalog),/evidence/);
 assert.deepEqual(validatedDecision({topicId:"frontend",name:null},"Aprender React",catalog),{topicId:"frontend"});
});
