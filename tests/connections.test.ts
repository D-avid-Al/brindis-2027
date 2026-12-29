import {test} from "node:test";
import assert from "node:assert/strict";
import {connectionTeams,connectionMailto} from "../lib/connections.ts";
test("La coordinación solo abre un borrador para los integrantes consentidos",()=>{
 const group={topic:"x",name:"IA & aprendizaje",cohort:1,count:2,emails:["a+tag@example.com","bad\r\nBcc: attacker@example.com"],active:true};
 const link=connectionMailto(group)!;
 assert.ok(link.startsWith("mailto:a%2Btag@example.com?subject="));
 assert.ok(!link.includes("attacker"));
 assert.ok(decodeURIComponent(link).includes("Meet o Teams"));
 assert.equal(connectionMailto({...group,simulation:true}),null);
 assert.equal(connectionMailto({...group,active:false}),null);
});

test("Teams abre un borrador con los mismos participantes, sin contactos no consentidos",()=>{
 const group={topic:"x",name:"IA & aprendizaje",cohort:1,count:2,emails:["a+tag@example.com","bad\r\nBcc: attacker@example.com"],active:true};
 const url=new URL(connectionTeams(group)!);
 assert.equal(url.origin,"https://teams.microsoft.com");
 assert.equal(url.pathname,"/l/chat/0/0");
 assert.equal(url.searchParams.get("users"),"a+tag@example.com");
 assert.equal(url.searchParams.get("topicName"),"2027 · IA & aprendizaje");
 assert.equal(connectionTeams({...group,simulation:true}),null);
});
