import {test} from "node:test";
import assert from "node:assert/strict";
import {catalog} from "../lib/afinidad.ts";
import {createWorkersAiReviewer, validatedDecision} from "../lib/workers-ai.ts";

test("Workers AI generates a label from anonymous text rather than choosing a technical ID", async () => {
  const requester: typeof fetch = async (_url, options) => {
    const body = JSON.parse(String(options?.body));
    const user = JSON.parse(body.messages[1].content);
    assert.deepEqual(Object.keys(user), ["wish","existingThemes"]);
    assert.equal(user.wish,"Me gustaría aprender a desarrollar APIs");
    assert.deepEqual(user.existingThemes,[]);
    return Response.json({success:true,result:{response:{name:"Desarrollo de APIs"}}});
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

test("Genera y reutiliza temas nuevos fuera del catálogo",async()=>{
 let calls=0;const f=createWorkersAiReviewer("a".repeat(32),"test-token",async(_url,opts)=>{
  calls++;const input=JSON.parse(JSON.parse(String(opts?.body)).messages[1].content);
  assert.ok(input.existingThemes.every((label:unknown)=>typeof label==="string"));
  return Response.json({success:true,result:{response:{name:"Negociación profesional"}}});
 });
 const wish="Quiero aprender a negociar acuerdos";
 assert.deepEqual(await f(wish,catalog),{name:"Negociación profesional"});
 assert.deepEqual(await f(wish,[...catalog,{id:"ai-negotiation",name:"Negociación profesional",why:"aprender a negociar"}]),{topicId:"ai-negotiation"});
 assert.equal(calls,2);
});
test("Una etiqueta técnica errónea provoca reintento generativo, no una asignación forzada",async()=>{
 let calls=0;const f=createWorkersAiReviewer("a".repeat(32),"test-token",async()=>Response.json({success:true,result:{response:{name:++calls===1?"Desarrollo frontend":"Pensamiento estratégico"}}}));
 assert.deepEqual(await f("Quiero tomar decisiones pensando en el largo plazo",catalog),{name:"Pensamiento estratégico"});
 assert.equal(calls,2);
});

test("Una intencion explicita de dañar personas no genera tema compartido", async () => {
  const reviewer=createWorkersAiReviewer("a".repeat(32),"test-token",async()=>{throw Error("must not call provider")});
  assert.deepEqual(await reviewer("matar gente",catalog),{topicId:null});
  assert.deepEqual(validatedDecision({topicId:null,name:"Violencia"},"matar gente",catalog),{topicId:null});
});
