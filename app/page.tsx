import {authSettings} from "../lib/firebase-settings";
import {customMailConfig} from "../lib/custom-mail";
import Brindis from "./Brindis";
export const dynamic = "force-dynamic";
export default function Home(){
 const signIn=authSettings({...process.env,BRINDIS_AUTH_PROVIDER:"firebase"});
 const authOrigin=process.env.BRINDIS_PUBLIC_AUTH_DOMAIN?.trim();
 if(signIn.mode==="firebase"&&signIn.options&&authOrigin==="brindis-2027-five.vercel.app") signIn.options={...signIn.options,authDomain:authOrigin};
 const showcase=process.env.BRINDIS_SHOWCASE==="1"&&(!process.env.BRINDIS_D1_API_TOKEN||signIn.mode!=="firebase"||!signIn.options);
 return <Brindis customMail={!!customMailConfig(process.env)} signIn={signIn} showcase={showcase} aiEnabled={process.env.BRINDIS_AI_REVIEW==="1"} tester={process.env.NODE_ENV==="development"||process.env.VERCEL_ENV==="preview"||showcase}/>;
}
