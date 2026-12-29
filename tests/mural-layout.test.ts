import {test} from "node:test";
import assert from "node:assert/strict";
import {packMural} from "../lib/mural-layout.ts";
const names=["Agentes de IA","Evaluación de modelos","RAG y búsqueda","IA responsable","LLMOps y MLOps","Cloud y DevOps","Mentoría y aprendizaje","Optimización de IA","Python y datos","Inglés conversacional","Open source","Bienestar y equilibrio"];
const topics=names.map((name,i)=>({id:`t${i}`,name,count:[9,8,7,6,6,5,5,5,5,4,3,4][i]}));
for(const width of [290,420,690,1000]) test(`Nube interactiva sin solapamiento a ${width}px`,()=>{
 const l=packMural(topics,width);
 assert.equal(l.words.length,topics.length);
 assert.deepEqual(l,packMural(topics,width));
 for(const w of l.words){
  assert.ok(w.left>=0&&w.top>=0&&w.left+w.width<=width&&w.top+w.height<=l.height);
  for(const o of l.words)if(o!==w)assert.ok(w.left>=o.left+o.width||w.left+w.width<=o.left||w.top>=o.top+o.height||w.top+w.height<=o.top);
 }
 assert.ok(l.words.find(w=>w.count===9)!.font>l.words.find(w=>w.count===3)!.font);
 assert.ok(l.words.some(w=>w.vertical)||width<400);
});
test("Etiqueta larga y recuentos iguales conservan toda la información",()=>{
 const l=packMural([{id:"a",name:"Automatización de proyectos multidisciplinarios de IA",count:1},{id:"b",name:"Aprender inglés",count:1}],260);
 assert.equal(l.words.length,2);assert.equal(l.words[0].name,"Automatización de proyectos multidisciplinarios de IA");assert.ok(l.words.every(w=>w.left>=0&&w.left+w.width<=260));
});
