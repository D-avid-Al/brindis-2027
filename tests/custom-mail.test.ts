import {test} from "node:test";
import assert from "node:assert/strict";
import {createHmac} from "node:crypto";
import {readFileSync} from "node:fs";
import {generateKeyPair,exportPKCS8,decodeJwt} from "jose";
import {customMailConfig,CONTINUE_URL,validEmail,validatedLoginLink,generateMailLink,relayPayload,reserveMail} from "../lib/custom-mail.ts";
const account={type:"service_account",project_id:"brindis-test",client_email:"relay@brindis-test.iam.gserviceaccount.com",private_key:"-----BEGIN PRIVATE KEY-----fake"};
const env={BRINDIS_CUSTOM_MAIL:"1",FIREBASE_PROJECT_ID:"brindis-test",FIREBASE_API_KEY:"key-test",BRINDIS_MAIL_RELAY_URL:"https://script.google.com/macros/s/test/exec",BRINDIS_MAIL_RELAY_SECRET:"x".repeat(40),BRINDIS_FIREBASE_SERVICE_ACCOUNT_JSON:JSON.stringify(account),CLOUDFLARE_ACCOUNT_ID:"example",BRINDIS_D1_DATABASE_ID:"example",BRINDIS_D1_API_TOKEN:"example"};
const cfg=customMailConfig(env)!;
const action=new URL("https://brindis-test.firebaseapp.com/__/auth/action");
action.search=new URLSearchParams({apiKey:cfg.apiKey,mode:"signIn",oobCode:"abcdef123456",continueUrl:CONTINUE_URL}).toString();

test("Custom mail disabled unless all variables and service project match",()=>{
 assert.equal(customMailConfig({}),null);
 assert.equal(customMailConfig({...env,BRINDIS_CUSTOM_MAIL:"0"}),null);
 assert.equal(customMailConfig({...env,BRINDIS_MAIL_RELAY_SECRET:"short"}),null);
 assert.equal(customMailConfig({...env,BRINDIS_MAIL_RELAY_URL:"https://evil.example/"}),null);
 assert.equal(customMailConfig({...env,FIREBASE_PROJECT_ID:"wrong"}),null);
 assert.ok(cfg);
});
test("Email accepts one mailbox only",()=>{
 assert.equal(validEmail(" Person@Example.org "),"person@example.org");
 for(const input of ["a@example.org,b@example.org","a\nb@example.org","Name <a@example.org>",null])assert.equal(validEmail(input),null);
});
test("OOB action and nested Hosting link strictly validated; direct app receives real code",()=>{
 const link=new URL(validatedLoginLink(action.href,cfg));
 assert.equal(link.origin,new URL(CONTINUE_URL).origin);
 assert.equal(link.searchParams.get("brindis-login"),"1");
 assert.equal(link.searchParams.get("oobCode"),"abcdef123456");
 const wrapped=new URL("https://brindis-test.firebaseapp.com/__/auth/links");
 wrapped.searchParams.set("link",action.href);
 assert.equal(validatedLoginLink(wrapped.href,cfg),link.href);
 for(const [from,to] of [["brindis-test.firebaseapp.com","evil.example"],["mode=signIn","mode=resetPassword"],["apiKey=key-test","apiKey=other"],["brindis-2027-five.vercel.app","evil.example"]])assert.throws(()=>validatedLoginLink(action.href.replace(from,to),cfg));
});
test("Generate Firebase action with OAuth and returnOobLink; never send via Firebase",async()=>{
 const keys=await generateKeyPair("RS256",{extractable:true});
 const config={...cfg,privateKey:await exportPKCS8(keys.privateKey)};
 const calls: {url:string;options?:RequestInit}[]=[];
 const mock=async(input:RequestInfo|URL,options?:RequestInit)=>{
   calls.push({url:String(input),options});
   return Response.json(calls.length===1?{access_token:"fake-token"}:{oobLink:action.href});
 };
 const link=await generateMailLink(config,"person@example.org",mock as typeof fetch);
 assert.match(link,/oobCode=abcdef123456/);
 const form=calls[0].options?.body as URLSearchParams;
 assert.equal(decodeJwt(form.get("assertion")!).scope,"https://www.googleapis.com/auth/identitytoolkit");
 const body=JSON.parse(String(calls[1].options?.body));
 assert.deepEqual(body,{requestType:"EMAIL_SIGNIN",email:"person@example.org",returnOobLink:true,continueUrl:CONTINUE_URL,canHandleCodeInApp:true});
});
test("Relay payload signature binds exactly timestamp, nonce, recipient and link",()=>{
 const link=validatedLoginLink(action.href,cfg);
 const p=relayPayload(cfg,"person@example.org",link,123,"00000000-0000-4000-8000-000000000000");
 assert.equal(p.signature,createHmac("sha256",cfg.secret).update(JSON.stringify([p.ts,p.nonce,p.email,p.link])).digest("hex"));
 const script=readFileSync("scripts/apps-script-mail.gs","utf8");
 const encoded=script.match(/const LOGIN_TEMPLATE = (.*);\r?\n/)?.[1];
 assert.equal(JSON.parse(encoded!),readFileSync("emails/login.html","utf8"));
});
test("Rate limit uses only hashed email and IP and refuses quota exhaustion",async()=>{
 const calls:{sql:string;args:unknown[]}[]=[];
 const db={prepare(sql:string){return {bind(...args:unknown[]){calls.push({sql,args});return {run:async()=>({meta:{changes:0}})};}};}} as unknown as D1Database;
 assert.equal(await reserveMail(db,cfg,"person@example.org","1.2.3.4",100000000),false);
 assert.match(calls[0].sql,/count\(\*\)/);
 assert.ok(!JSON.stringify(calls).includes("person@example.org"));
 assert.ok(!JSON.stringify(calls).includes("1.2.3.4"));
});
import vm from "node:vm";
test("Apps Script refuses forged/repeated requests and produces only fixed email content",()=>{
 const script=readFileSync("scripts/apps-script-mail.gs","utf8");
 const fields=new Map([["BRINDIS_MAIL_RELAY_SECRET",cfg.secret]]);
 const sent:Record<string,unknown>[]=[];
 const context=vm.createContext({
  ContentService:{MimeType:{JSON:"json"},createTextOutput(text:string){return {setMimeType(){return JSON.parse(text);}};}},
  Utilities:{Charset:{UTF_8:"UTF_8"},computeHmacSha256Signature(value:string,secret:string){return Array.from(createHmac("sha256",secret).update(value).digest());}},
  PropertiesService:{getScriptProperties(){return {getProperty:(key:string)=>fields.get(key),setProperty:(key:string,value:string)=>fields.set(key,value)};}},
  LockService:{getScriptLock(){return {tryLock:()=>true,releaseLock:()=>{}};}},
  MailApp:{getRemainingDailyQuota:()=>100,sendEmail:(email:Record<string,unknown>)=>sent.push(email)}
 });
 vm.runInContext(script,context);
 const doPost=context.doPost as (args:unknown)=>{ok:boolean};
 const post=(data:unknown)=>doPost({postData:{contents:JSON.stringify(data)}}).ok;
 const payload=relayPayload(cfg,"person@example.org",validatedLoginLink(action.href,cfg));
 assert.equal(post({...payload,email:"other@example.org"}),false);
 assert.equal(post({...payload,body:"arbitrary email"}),false);
 assert.equal(post(payload),true);
 assert.equal(post(payload),false);
 assert.equal(sent.length,1);
 assert.equal(sent[0].to,"person@example.org");
 assert.match(String(sent[0].htmlBody),/brindis-telus-fuegos\.gif/);
 assert.match(String(sent[0].htmlBody),/&amp;mode=signIn/);
 assert.ok(!String(sent[0].htmlBody).includes("{{LOGIN_URL}}"));
 assert.ok(!JSON.stringify([...fields.values()]).includes("person@example.org"));
});
