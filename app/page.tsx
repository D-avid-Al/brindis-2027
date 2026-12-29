import {headers} from "next/headers";
import {authSettings} from "../lib/firebase-settings";
import {customMailConfig} from "../lib/custom-mail";
import {configuredD1} from "../lib/d1-http";
import type {TopicTotal} from "../lib/temas";
import Brindis from "./Brindis";
export const dynamic = "force-dynamic";
export default async function Home({searchParams}:{searchParams:Promise<{demo?:string|string[]}>}){
 const params=await searchParams;
 if(params.demo==="1"){
  const db=configuredD1();
  if(!db)return <main><h1>Simulación no disponible</h1><a href="/">Volver a Brindis</a></main>;
  const aliases:Record<string,string>={english:"english",python:"python",cloud:"cloud",mentoring:"mentorship",oss:"opensource"};
  try{
   const rows=(await db.prepare("SELECT topic,label,COUNT(DISTINCT participant) AS count FROM brindis_mock_wishes GROUP BY topic,label").all<{topic:string;label:string;count:number}>()).results;
   const mockTotals:TopicTotal[]=rows.map(r=>({id:aliases[r.topic]??"ai-demo-"+r.topic,name:r.label,count:r.count}));
   return <Brindis showcase mockTotals={mockTotals} aiEnabled signIn={{mode:"sites"}}/>;
  }catch{return <main><h1>Simulación no disponible</h1><a href="/">Volver a Brindis</a></main>}
 }
 const signIn=authSettings({...process.env,BRINDIS_AUTH_PROVIDER:"firebase"});
 const authOrigin=process.env.BRINDIS_PUBLIC_AUTH_DOMAIN?.trim();
 const host=(await headers()).get("host")?.toLowerCase();
 if(signIn.mode==="firebase"&&signIn.options&&host==="telus2027.vercel.app") signIn.options={...signIn.options,authDomain:"telus2027.vercel.app"};
 else if(signIn.mode==="firebase"&&signIn.options&&authOrigin==="brindis-2027-five.vercel.app") signIn.options={...signIn.options,authDomain:authOrigin};
 const showcase=process.env.BRINDIS_SHOWCASE==="1"&&(!process.env.BRINDIS_D1_API_TOKEN||signIn.mode!=="firebase"||!signIn.options);
 return <Brindis chatAutoPublic={process.env.BRINDIS_CHAT_AUTO_PUBLIC==="1"} customMail={!!customMailConfig(process.env)} signIn={signIn} showcase={showcase} aiEnabled={process.env.BRINDIS_AI_REVIEW==="1"} tester={process.env.NODE_ENV==="development"||process.env.VERCEL_ENV==="preview"||showcase}/>;
}
