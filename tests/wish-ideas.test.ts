import {test} from "node:test";
import assert from "node:assert/strict";
import {availableIdeas} from "../lib/wish-ideas.ts";
test("Ideas pertinentes al equipo y sin repetir deseos o temas ya elegidos",()=>{
 const all=availableIdeas([]);
 assert.ok(all.length>=25);
 assert.ok(all[0].includes("agentes de IA"));
 const filtered=availableIdeas([{body:"Aprender TypeScript",topic:"typescript"},{body:"Armar un laboratorio de agentes de IA con el equipo",topic:"ai"},{body:"Hablar inglés en reuniones",topic:"english"}]);
 assert.ok(!filtered.some(x=>/typescript|agentes de ia|inglés/i.test(x)));
 assert.ok(filtered.some(x=>/benchmarks/i.test(x)));
 assert.equal(new Set(filtered).size,filtered.length);
});
