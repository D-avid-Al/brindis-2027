import type { Metadata } from "next";
import { configuredD1 } from "../../lib/d1-http";
import { DemoMural, type MockWish } from "./DemoMural";
import Brindis from "../Brindis";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Demo | Deseos 2027", robots: { index: false, follow: false } };

async function simulation(interactive: boolean) {
  const db = configuredD1();
  if (!db) return null;
  if (interactive) {
    const aliases: Record<string, string> = {
      english: "english", python: "python", cloud: "cloud", mentoring: "mentorship", oss: "opensource",
    };
    const { results } = await db.prepare(
      "SELECT topic,label,COUNT(DISTINCT participant) AS count FROM brindis_mock_wishes GROUP BY topic,label",
    ).all<{ topic: string; label: string; count: number }>();
    const mockTotals = results.map(row => ({
      id: aliases[row.topic] ?? "ai-demo-" + row.topic, name: row.label, count: row.count,
    }));
    return { mockTotals };
  }
  const { results } = await db.prepare(
    "SELECT id,participant,topic,label,body,day FROM brindis_mock_wishes ORDER BY day,id",
  ).all<MockWish>();
  return { rows: results };
}

export default async function DemoPage({ searchParams }: {
  searchParams: Promise<{ modo?: string | string[] }>;
}) {
  const { modo } = await searchParams;
  const data = await simulation(modo === "interactivo").catch(() => null);
  if (!data) return <main className="mock-page"><h1>Demo no disponible</h1><p>No se pudo cargar la simulación.</p></main>;
  if (data.mockTotals) return <Brindis key="demo" showcase mockTotals={data.mockTotals} aiEnabled signIn={{ mode: "sites" }} />;
  return <DemoMural rows={data.rows} />;
}
