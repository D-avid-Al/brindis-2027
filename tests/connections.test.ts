import {test} from "node:test";
import assert from "node:assert/strict";
import {chatSpaceUrl,connectionContacts,googleChatUrl} from "../lib/connections.ts";
test("Google Chat usa solo direcciones verificadas del grupo con consentimiento",()=>{
 const group={topic:"x",name:"IA & aprendizaje",cohort:1,count:3,emails:["a+tag@example.com","b@example.com","bad\r\nBcc: attacker@example.com","a+tag@example.com"],active:true};
 assert.deepEqual(connectionContacts(group),["a+tag@example.com","b@example.com"]);
 assert.deepEqual(connectionContacts({...group,simulation:true}),[]);
 assert.deepEqual(connectionContacts({...group,active:false}),[]);
 assert.equal(googleChatUrl,"https://chat.google.com/");
});

test("Solo enlaces a espacios de Google Chat, sin webhooks ni hosts ajenos",()=>{
 assert.equal(chatSpaceUrl("https://chat.google.com/room/AAAAgroup123?cls=7"),"https://chat.google.com/room/AAAAgroup123");
 assert.equal(chatSpaceUrl("https://mail.google.com/mail/u/0/#chat/space/AAAAgroup123"),"https://chat.google.com/room/AAAAgroup123");
 assert.equal(chatSpaceUrl("https://chat.google.com/u/0/space/AAAAgroup123"),"https://chat.google.com/room/AAAAgroup123");
 assert.equal(chatSpaceUrl("https://chat.google.com.evil.com/room/AAAAgroup123"),null);
 assert.equal(chatSpaceUrl("https://chat.google.com/"),null);
 assert.equal(chatSpaceUrl("https://chat.googleapis.com/v1/spaces/AAAAgroup123/messages?key=secret"),null);
});
