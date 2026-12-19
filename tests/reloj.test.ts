import {test} from "node:test";
import assert from "node:assert/strict";
import {clockResponse,clockSnapshot,midnight} from "../lib/time.ts";
test("El servidor confirma medianoche y también cualquier ingreso posterior",()=>{
 assert.deepEqual(clockSnapshot(midnight-1),{now:midnight-1,started:false});
 assert.deepEqual(clockSnapshot(midnight),{now:midnight,started:true});
 assert.deepEqual(clockSnapshot(midnight+86_400_000),{now:midnight+86_400_000,started:true});
});
test("La respuesta del reloj usa la hora del servidor y no se cachea",async()=>{
 const response=clockResponse(midnight);
 assert.match(response.headers.get("cache-control")||"",/no-store/);
 const value=await response.json();
 assert.deepEqual(value,{now:midnight,started:true});
 assert.equal(value.started,value.now>=midnight);
});
