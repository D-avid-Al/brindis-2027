import Brindis from "./Brindis";
export const dynamic = "force-dynamic";
export default function Home(){return <Brindis tester={process.env.NODE_ENV==="development"}/>}
