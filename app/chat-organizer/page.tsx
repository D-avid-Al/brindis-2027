import {headers} from "next/headers";
import {authSettings} from "../../lib/firebase-settings";
import Organizer from "./Organizer";
export const dynamic="force-dynamic";
export default async function ChatOrganizer(){
 const signIn=authSettings({...process.env,BRINDIS_AUTH_PROVIDER:"firebase"});
 if(signIn.mode!=="firebase"||!signIn.options||!process.env.BRINDIS_CHAT_ORGANIZER_EMAIL)return <main>Organizador no habilitado.</main>;
 const host=(await headers()).get("host");
 const options=host==="telus2027.vercel.app"?{...signIn.options,authDomain:host}:signIn.options;
 return <Organizer config={options}/>;
}
