import {createHmac, randomUUID} from "node:crypto";
import {importPKCS8, SignJWT} from "jose";

export const CONTINUE_URL = "https://brindis-2027-five.vercel.app/?brindis-login=1";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
type Env = Record<string, string | undefined>;
export type MailConfig = {project: string; apiKey: string; clientEmail: string; privateKey: string; relayUrl: string; secret: string};

export function customMailConfig(env: Env): MailConfig | null {
  if (env.BRINDIS_CUSTOM_MAIL !== "1") return null;
  const project=env.FIREBASE_PROJECT_ID?.trim(), apiKey=env.FIREBASE_API_KEY?.trim(), relayUrl=env.BRINDIS_MAIL_RELAY_URL?.trim(), secret=env.BRINDIS_MAIL_RELAY_SECRET;
  if (!project || !/^[a-z0-9-]+$/.test(project) || !apiKey || !/^[\w-]+$/.test(apiKey) || !relayUrl || !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(relayUrl) || !secret || secret.length < 32 || !env.CLOUDFLARE_ACCOUNT_ID || !env.BRINDIS_D1_DATABASE_ID || !env.BRINDIS_D1_API_TOKEN) return null;
  try {
    const account=JSON.parse(env.BRINDIS_FIREBASE_SERVICE_ACCOUNT_JSON ?? "");
    if (account.type !== "service_account" || account.project_id !== project || typeof account.client_email !== "string" || !account.client_email.endsWith("@" + project + ".iam.gserviceaccount.com") || typeof account.private_key !== "string" || !account.private_key.startsWith("-----BEGIN PRIVATE KEY-----")) return null;
    return {project,apiKey,relayUrl,secret,clientEmail:account.client_email,privateKey:account.private_key};
  } catch { return null; }
}

export function validEmail(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const email=input.trim().toLowerCase();
  return email.length<=254 && /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/.test(email) ? email : null;
}

const digest=(secret:string,value:string)=>createHmac("sha256",secret).update(value).digest("hex");

export async function reserveMail(db: D1Database, config: MailConfig, email:string, ip:string, now=Date.now()) {
  const hour=now-60*60*1000, day=now-24*60*60*1000;
  const emailHash=digest(config.secret,"email:"+email), ipHash=digest(config.secret,"ip:"+ip);
  // Atomic single SQLite statement so simultaneous requests cannot exceed a quota.
  const result=await db.prepare(`INSERT INTO login_mail_attempts (id,email_hash,ip_hash,created_at)
    SELECT ?,?,?,?
    WHERE (SELECT count(*) FROM login_mail_attempts WHERE email_hash=? AND created_at>?)<3
      AND (SELECT count(*) FROM login_mail_attempts WHERE ip_hash=? AND created_at>?)<10
      AND (SELECT count(*) FROM login_mail_attempts WHERE created_at>?)<70`)
    .bind(randomUUID(),emailHash,ipHash,now,emailHash,hour,ipHash,hour,day).run();
  if (result.meta.changes!==1) return false;
  await db.prepare("DELETE FROM login_mail_attempts WHERE created_at<=?").bind(day).run();
  return true;
}

/** Use only the actual Firebase OOB sign-in result, never caller-provided URLs. */
export function validatedLoginLink(raw:unknown, config:Pick<MailConfig,"project"|"apiKey">):string {
  if(typeof raw!=="string" || raw.length>8192)throw new Error("Invalid login link");
  const trusted=(url:URL)=>url.protocol==="https:"&&!url.username&&!url.password&&!url.port&&
    (url.hostname===config.project+".firebaseapp.com"||url.hostname===config.project+".web.app"||url.hostname===new URL(CONTINUE_URL).hostname);
  let url=new URL(raw);
  // Firebase may wrap its action URL in a Firebase Hosting link.
  if(!trusted(url))throw new Error("Invalid login host");
  const nested=url.searchParams.get("link");
  if(nested){url=new URL(nested);if(!trusted(url))throw new Error("Invalid login host");}
  const oobCode=url.searchParams.get("oobCode");
  if(url.searchParams.get("mode")!=="signIn" || url.searchParams.get("apiKey")!==config.apiKey ||
     url.searchParams.get("continueUrl")!==CONTINUE_URL || !oobCode || !/^[\w-]{10,1024}$/.test(oobCode))throw new Error("Invalid login action");
  // The app's existing Firebase SDK consumes this exact code without redirecting
  // to an unexpected host; no recipient email embedded in the link.
  const app=new URL(CONTINUE_URL);
  app.searchParams.set("mode","signIn");
  app.searchParams.set("apiKey",config.apiKey);
  app.searchParams.set("oobCode",oobCode);
  return app.href;
}

export async function generateMailLink(config:MailConfig,email:string,request:typeof fetch=fetch) {
  const key=await importPKCS8(config.privateKey,"RS256");
  const assertion=await new SignJWT({scope:"https://www.googleapis.com/auth/identitytoolkit"})
    .setProtectedHeader({alg:"RS256",typ:"JWT"}).setIssuer(config.clientEmail)
    .setAudience(TOKEN_URL).setIssuedAt().setExpirationTime("5m").sign(key);
  const tokenResponse=await request(TOKEN_URL,{
    method:"POST",headers:{"content-type":"application/x-www-form-urlencoded"},
    body:new URLSearchParams({grant_type:"urn:ietf:params:oauth:grant-type:jwt-bearer",assertion}),
    cache:"no-store",signal:AbortSignal.timeout(10000)
  });
  if(!tokenResponse.ok)throw new Error("Login token unavailable");
  const token=await tokenResponse.json() as {access_token?:unknown};
  if(typeof token.access_token!=="string")throw new Error("Login token unavailable");
  const reply=await request("https://identitytoolkit.googleapis.com/v1/projects/"+encodeURIComponent(config.project)+"/accounts:sendOobCode",{
    method:"POST",headers:{"content-type":"application/json",authorization:"Bearer "+token.access_token,"X-Firebase-Locale":"es"},
    body:JSON.stringify({requestType:"EMAIL_SIGNIN",email,returnOobLink:true,continueUrl:CONTINUE_URL,canHandleCodeInApp:true}),
    cache:"no-store",signal:AbortSignal.timeout(10000)
  });
  if(!reply.ok)throw new Error("Login link unavailable");
  const response=await reply.json() as {oobLink?:unknown};
  return validatedLoginLink(response.oobLink,config);
}

export function relayPayload(config:MailConfig,email:string,link:string,ts=Date.now(),nonce=randomUUID()) {
  const fields=[ts,nonce,email,link];
  return {ts,nonce,email,link,signature:digest(config.secret,JSON.stringify(fields))};
}
export async function deliverMail(config:MailConfig,email:string,link:string,request:typeof fetch=fetch) {
  const reply=await request(config.relayUrl,{
    method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(relayPayload(config,email,link)),
    cache:"no-store",signal:AbortSignal.timeout(20000)
  });
  if(!reply.ok)throw new Error("Login delivery unavailable");
  const data=await reply.json() as {ok?:boolean};
  if(data.ok!==true)throw new Error("Login delivery unavailable");
}
