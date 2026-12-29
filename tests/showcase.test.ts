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
