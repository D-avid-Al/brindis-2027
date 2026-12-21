import {env} from "cloudflare:workers";
import {authSettings} from "../lib/firebase-settings";
import Brindis from "./Brindis";
export const dynamic = "force-dynamic";
export default function Home(){return <Brindis signIn={authSettings(env)} tester={process.env.NODE_ENV==="development"}/>}
