import assert from "node:assert/strict";
import { test } from "node:test";
import {readFileSync} from "node:fs";
const source=(file:string)=>readFileSync(new URL("../"+file,import.meta.url),"utf8");
test("Celebración: archivos de video para móvil y escritorio",()=>{
 for(const format of ["vertical","wide"]) {
  const video=readFileSync(new URL("../public/medianoche/tech-2027/montaje-"+format+".mp4",import.meta.url));
  assert.equal(video.toString("ascii",4,8),"ftyp");
 }
});
test("Celebración: no hay controles de tester en la portada ni en el cierre",()=>{
 assert.doesNotMatch(source("app/Cielo.tsx") + source("app/Cierre.tsx"),/Probar medianoche|Salir del tester|mode="test"|cierre-tester/);
 const cierre=source("app/Cierre.tsx");
 assert.match(cierre,/sessionStorage.getItem\(welcomeKey\)/);
 assert.match(cierre,/prefers-reduced-motion: reduce/);
 assert.match(cierre,/onEnded=\{finish\}/);
 assert.match(cierre,/onError=\{finish\}/);
 assert.match(cierre,/started\)\{/);
});
