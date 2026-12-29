import {test} from "node:test";
import assert from "node:assert/strict";
import {createGoogleChatSpace} from "../lib/google-chat.ts";
const input={token:"ya29.ABCDEFGHIJKLMNOPQRSTUV",owner:"owner@example.com",topic:"ai",name:"IA",emails:["owner@example.com","peer@example.com","bad\r\nBCC:x@example.com"],requestId:"12345678-1234-4567-1234-abcdef123456"};
test("Google Chat setup verifica la cuenta e invita solo los integrantes válidos",async()=>{
 const calls:{url:string;body?:unknown}[]=[];
 const request=async(url:RequestInfo|URL,init?:RequestInit)=>{
  calls.push({url:String(url),body:init?.body?JSON.parse(String(init.body)):undefined});
  return calls.length===1?Response.json({email:"owner@example.com",email_verified:true}):Response.json({name:"spaces/AAAA1234567"});
 };
 assert.equal(await createGoogleChatSpace(input,request as typeof fetch),"https://chat.google.com/room/AAAA1234567");
 assert.equal(calls.length,2);
 assert.equal(calls[1].url,"https://chat.googleapis.com/v1/spaces:setup");
 assert.deepEqual((calls[1].body as {memberships:unknown}).memberships,[{member:{name:"users/peer@example.com",type:"HUMAN"}}]);
});
test("No crea un espacio si la cuenta autorizada no coincide",async()=>{
 let calls=0;
 const response=async()=>{calls++;return Response.json({email:"another@example.com",email_verified:true})};
 await assert.rejects(createGoogleChatSpace(input,response as typeof fetch),/misma cuenta/);
 assert.equal(calls,1);
});
test("La prueba sin invitados usa spaces.create y devuelve diagnóstico seguro",async()=>{
 const requests:string[]=[];
 const fake:typeof fetch=async (url, init)=>{
  requests.push(String(url));
  if(String(url).includes("userinfo"))return Response.json({email:"owner@example.com",email_verified:true});
  assert.equal(String(url),"https://chat.googleapis.com/v1/spaces?requestId=pilot-id");
  const data=JSON.parse(String(init?.body));
  assert.equal(data.spaceType,"SPACE");assert.equal(data.externalUserAllowed,false);
  assert.equal(data.memberships,undefined);
  return Response.json({error:{status:"NOT_FOUND",message:"Google Chat app not configured",details:[{reason:"CHAT_APP_NOT_CONFIGURED"}]}},{status:404});
 };
 await assert.rejects(()=>createGoogleChatSpace({token:"ya29.ABCDEFGHIJKLMNOPQRSTUVWXYZ",owner:"owner@example.com",topic:"pilot",name:"Prueba",emails:[],requestId:"pilot-id",externalUserAllowed:false},fake),/configurar la aplicación.*404 \/ NOT_FOUND \/ CHAT_APP_NOT_CONFIGURED/);
 assert.equal(requests.length,2);
});

test("La cuenta personal omite externalUserAllowed y no invita a terceros",async()=>{
 const calls:string[]=[];
 const fake:typeof fetch=async(url,init)=>{
  calls.push(String(url));
  if(String(url).includes("userinfo"))return Response.json({email:"personal@gmail.com",email_verified:true});
  const body=JSON.parse(String(init?.body));
  assert.equal(body.externalUserAllowed,undefined);assert.equal(body.memberships,undefined);assert.equal(body.accessSettings,undefined);
  return Response.json({name:"spaces/AAAPersonal"});
 };
 assert.equal(await createGoogleChatSpace({token:"ya29.ABCDEFGHIJKLMNOPQRSTUVWXYZ",owner:"personal@gmail.com",topic:"pilot-personal",name:"Prueba personal",emails:[],requestId:"personal-test",consumerAccount:true},fake),"https://chat.google.com/room/AAAPersonal");
 assert.equal(calls.length,2);
});
