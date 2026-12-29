import {test} from "node:test";
import assert from "node:assert/strict";
import {connectionContacts,googleChatUrl} from "../lib/connections.ts";
test("Google Chat usa solo direcciones verificadas del grupo con consentimiento",()=>{
 const group={topic:"x",name:"IA & aprendizaje",cohort:1,count:3,emails:["a+tag@example.com","b@example.com","bad\r\nBcc: attacker@example.com","a+tag@example.com"],active:true};
 assert.deepEqual(connectionContacts(group),["a+tag@example.com","b@example.com"]);
 assert.deepEqual(connectionContacts({...group,simulation:true}),[]);
 assert.deepEqual(connectionContacts({...group,active:false}),[]);
 assert.equal(googleChatUrl,"https://chat.google.com/");
});
