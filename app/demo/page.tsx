import type { Metadata } from "next";
import { configuredD1 } from "../../lib/d1-http";
import { DemoMural, type MockWish } from "./DemoMural";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {title:"Demo | Deseos 2027",robots:{index:false,follow:false}};
export default async function DemoPage(){
  const db=configuredD1();
  if(!db)return <main className="mock-page"><h1>Demo no disponible</h1></main>;
  try {
    const result=await db.prepare("SELECT id,participant,topic,label,body,day FROM brindis_mock_wishes ORDER BY day,id").all<MockWish>();
    return <DemoMural rows={result.results}/>;
  } catch {
    return <main className="mock-page"><h1>Demo no disponible</h1><p>No se pudo cargar la simulación.</p></main>;
  }
}
