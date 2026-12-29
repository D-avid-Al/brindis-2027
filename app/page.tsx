import {authSettings} from "../lib/firebase-settings";
import Brindis from "./Brindis";
export const dynamic = "force-dynamic";
export default function Home(){return <Brindis signIn={authSettings({...process.env,BRINDIS_AUTH_PROVIDER:"firebase"})} tester={process.env.NODE_ENV==="development"||process.env.VERCEL_ENV==="preview"||process.env.BRINDIS_SHOWCASE==="1"}/>}
