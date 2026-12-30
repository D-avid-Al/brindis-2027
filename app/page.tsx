import {headers} from "next/headers";
import {authSettings} from "../lib/firebase-settings";
import {customMailConfig} from "../lib/custom-mail";
import {redirect} from "next/navigation";
import Brindis from "./Brindis";
export const dynamic = "force-dynamic";
export default async function Home({searchParams}:{searchParams:Promise<{demo?:string|string[]}>}){
 const params=await searchParams;
 // Keep existing demo links working, but render simulated data only under /demo.
 if(params.demo==="1")redirect("/demo?modo=interactivo#deseos");
 const signIn=authSettings({...process.env,BRINDIS_AUTH_PROVIDER:"firebase"});
 const authOrigin=process.env.BRINDIS_PUBLIC_AUTH_DOMAIN?.trim();
 const host=(await headers()).get("host")?.toLowerCase();
 if(signIn.mode==="firebase"&&signIn.options&&host==="telus2027.vercel.app") signIn.options={...signIn.options,authDomain:"telus2027.vercel.app"};
 else if(signIn.mode==="firebase"&&signIn.options&&authOrigin==="brindis-2027-five.vercel.app") signIn.options={...signIn.options,authDomain:authOrigin};
 return <Brindis chatAutoPublic={process.env.BRINDIS_CHAT_AUTO_PUBLIC==="1"}
   customMail={!!customMailConfig(process.env)} signIn={signIn}
   aiEnabled={process.env.BRINDIS_AI_REVIEW==="1"}/>;
}
