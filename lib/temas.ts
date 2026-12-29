import { catalog, classify, privateOnly } from "./afinidad.ts";

// Only curated, non-sensitive labels cross the account boundary.
// Never derive this list from free text, circle names or private groups.
const labels: Record<string, string> = {
  run: "Correr",
  english: "Hablar inglés",
  garden: "Cultivar una huerta",
  read: "Leer en grupo",
  portuguese: "Hablar portugués",
  bike: "Andar en bici",
  swim: "Nadar",
  photo: "Sacar fotos",
  draw: "Dibujar",
  walk: "Caminar",
  meditation: "Meditar",
  bread: "Hacer pan",
  writing: "Escribir relatos",
  pottery: "Hacer cerámica",
  sing: "Cantar",
  plants: "Cuidar plantas",
};

const allowed = new Map(catalog.map((t) => [t.id, labels[t.id] || t.name]));
export function labelFor(id: string | null, extra: {id:string;name:string}[]=[]): string | null {
  return id ? (allowed.get(id) ?? (id.startsWith("ai-")?extra.find(t=>t.id===id)?.name:null) ?? null) : null;
}

export function shareableTopic(wish: { body: string; preference: string | null }) {
  if (privateOnly(wish.body)) return null;
  const key = wish.preference ?? classify(wish.body);
  return labelFor(key) ? key : null;
}

export type TopicTotal = { id: string; name: string; count: number };

export function visibleTotals(
  rows: { topic: string; participants: number }[],
  paused: (key: string) => boolean,
  extra: {id:string;name:string}[] = [],
): TopicTotal[] {
  const totals: TopicTotal[] = [];
  for (const { topic, participants } of rows) {
    const name = labelFor(topic,extra);
    if (name && !paused(topic) && Number.isSafeInteger(participants) && participants > 0) {
      totals.push({ id: topic, name, count: participants });
    }
  }
  return totals.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "es"));
}

// A fixed, bounded scale keeps a single contribution legible next to a large group.
export function prominence(n: number, max = 16) {
  return Math.min(1, Math.log2(Math.max(1, n)) / Math.log2(Math.max(16, max)));
}
