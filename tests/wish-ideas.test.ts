import {test} from "node:test";
import assert from "node:assert/strict";
import {availableIdeas} from "../lib/wish-ideas.ts";
test("Sugerencias amplias, pertinentes al equipo y sin repetir temas",()=>{
 const all=availableIdeas([]);
 assert.ok(all.length>=25);
 assert.ok(all[0].includes("inteligencia artificial"));
 assert.ok(all.some(x=>/equilibrio/i.test(x)));
 assert.ok(all.some(x=>/equipo/i.test(x)));
 assert.ok(!all.some(x=>/Docker|TypeScript|RAG|LLMOps|benchmarks|AWS|dailies/i.test(x)));
 const filtered=availableIdeas([{body:"Aprender TypeScript",topic:"typescript"},{body:"Aprender más sobre inteligencia artificial y aplicarla en nuestros proyectos",topic:"ai"},{body:"Hablar inglés en reuniones",topic:"english"}]);
 assert.ok(!filtered.some(x=>/desarrollo de software|inteligencia artificial|inglés/i.test(x)));
 assert.ok(filtered.some(x=>/colaboramos/i.test(x)));
 assert.equal(new Set(filtered).size,filtered.length);
});
