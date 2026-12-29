import {headers} from "next/headers";
import {authSettings} from "../../lib/firebase-settings";
import Pilot from "./Pilot";
export const dynamic="force-dynamic";
export default async function ChatPilot(){
 const signIn=authSettings({...process.env,BRINDIS_AUTH_PROVIDER:"firebase"});
 if(signIn.mode!=="firebase"||!signIn.options||!process.env.BRINDIS_CHAT_ORGANIZER_EMAIL)return <main>Prueba no habilitada.</main>;
 const host=(await headers()).get("host");
 const options=host==="telus2027.vercel.app"?{...signIn.options,authDomain:host}:signIn.options;
 return <Pilot config={options}/>;
}
