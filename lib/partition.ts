import { catalog, classify, fold, privateOnly, topics as signals, type Topic } from "./afinidad.ts";
type Input = { id: string; body: string; preference: string | null; aiTopic?:string|null };
type Proposal = { topic: string; title: string; goal: string };
type Vector = { action: string; words: Set<string> };

const actions = [
  [
    "crear",
    /^(hacer|haciendo|armar|armarme|construir|crear|tejer|tejerme|bordar|coser|fabricar|preparar|elaborar|producir|disenar|confeccionar|realizar|montar|hornear|hacerme|hacerlos?)$/,
  ],
  [
    "estudiar",
    /^(aprender|estudiar|formarme|iniciarme|conocer|explorar|dominar|profundizar|capacitarme|cursar)$/,
  ],
  ["jugar", /^(jugar|disputar|competir|entrenar)$/],
  ["tocar", /^(tocar|interpretar|ensayar)$/],
  ["reparar", /^(reparar|arreglar|restaurar|recuperar|reciclar)$/],
  ["visitar", /^(visitar|conocer|viajar|recorrer)$/],
  ["ayudar", /^(ayudar|acompanar|colaborar|asistir|organizar)$/],
] as const;

const generic = new Set(
  "aprender estudiar quiero quisiera gustaria apuntarme deseos ano nuevo este proximo llegar mas otras otros nuestros juntas juntos nueva nuevas nuevos algo poco laboral habilidades cosas personas mejorar mejores mejor mucho todos todas cada poder algun empezar comenzar arrancar sobre hacer equipo compartir tiempo grupo gente casa depto departamento encuentro nuestro meses tomar tardes primera primer mis fines semana practicar lograr tener hacerme volver forma actividad para necesitamos puede buena buen experiencia mismo mismas trabajo laburo personal profesional mundo durante probar formar poner sumar dos unas unos nivel inicial hobby proyecto proyectos club taller clases cursos curso horas hora desde ademas pero como con esa nada amigas amigos costumbre artista artesanal artesanales casera caseras caseros casero tecnica tecnicas pequenos propios propias propio propia".split(
    " ",
  ),
);

const same: Record<string, string> = {
  candelas: "velas",
  vela: "velas",
  soya: "soja",
  jabones: "jabon",
  estampillas: "sellos",
  telar: "telares",
  cuadernos: "cuaderno",
  mesas: "mesa",
  juegos: "juego",
  barrilete: "barriletes",
  cometa: "barriletes",
  cometas: "barriletes",
  birra: "cerveza",
  cervezas: "cerveza",
  alfajores: "alfajor",
  empanadas: "empanada",
  mates: "mate",
  calabazas: "calabaza",
  muebles: "mueble",
  sillas: "silla",
  tapices: "tapiz",
  bufandas: "bufanda",
  puloveres: "sueter",
  sueteres: "sueter",
};

function vector(text: string): Vector | null {
  if (privateOnly(text)) return null;
  const clean = fold(text);
  if (
    /\b(no|tampoco|nunca|sin|dejar|evitar|odio|quizas|o|comprar|vender|donar|regalar|ni|cambiar|excepto|abandonar)\b/.test(
      clean,
    )
  ) {
    return null;
  }
  const parts = clean.split(" ");
  const verbs = actions.filter(([, r]) => parts.some((w) => r.test(w))).map(([a]) => a);
  const chosen = verbs.length > 1 ? verbs.filter((v) => v !== "estudiar") : verbs;
  if (chosen.length !== 1) return null;
  const words = new Set(
    parts
      .filter(
        (w) =>
          w.length > 3 &&
          !generic.has(w) &&
          !/^\d+$/.test(w) &&
          !actions.some(([, r]) => r.test(w)),
      )
      .map((w) => same[w] || w),
  );
  if (words.size < 2 || words.size > 9) return null;
  return { action: chosen[0], words };
}

function common(a: Vector, b: Vector) {
  if (a.action !== b.action) return [];
  const meet = [...a.words].filter((w) => b.words.has(w));
  return meet.length >= 2 && meet.length / Math.min(a.words.size, b.words.size) >= 0.66 ? meet : [];
}

// Solamente recibe la lista de la sesión actual y propuestas previamente consentidas.
// Se exige una actividad compatible y al menos dos conceptos concretos. No hay
// encadenamiento transitivo entre deseos sin evidencia mutua.
export function partition(
  mine: Input[],
  available: Proposal[],
  paused: (key: string) => boolean,
  extra: Topic[] = [],
) {
  const topics: Topic[] = [...catalog, ...extra].map((t) => ({ ...t }));
  const publicVectors: { id: string; v: Vector }[] = [];
  for (const c of available) {
    if (!c.topic.startsWith("custom-") || paused(c.topic)) continue;
    if (!topics.some((t) => t.id === c.topic)) {
      topics.push({
        id: c.topic,
        name: c.title,
        why: "trabajar juntos en «" + c.title + "»",
      });
    }
    const v = vector(c.title + " " + c.goal);
    if (v) publicVectors.push({ id: c.topic, v });
  }
  const pending: { v: Vector; i: number }[] = [];
  const wishes = mine.map((w, i) => {
    const safe = !privateOnly(w.body);
    let key = w.preference ?? w.aiTopic ?? classify(w.body);
    if (safe && !key && !signals.some(([, , , re]) => re.test(fold(w.body)))) {
      const v = vector(w.body);
      if (v) {
        const matches = publicVectors.filter((p) => common(p.v, v).length);
        if (matches.length === 1) key = matches[0].id;
        else if (!matches.length) pending.push({ v, i });
      }
    }
    const topic = safe && key && topics.some((t) => t.id === key) && !paused(key) ? key : null;
    return { id: w.id, body: w.body, topic, manual: w.preference !== null, safe };
  });
  // Las agrupaciones emergentes se regeneran al editar o borrar. Nunca se guardan
  // como propuestas ni se copian desde acá a campos compartidos.
  const used = new Set<number>();
  for (const a of pending) {
    if (used.has(a.i)) continue;
    const neighbors = pending.filter(
      (b) => b.i !== a.i && !used.has(b.i) && common(a.v, b.v).length,
    );
    if (!neighbors.length) continue;
    const shared = [...a.v.words].filter((w) => neighbors.every((b) => b.v.words.has(w)));
    if (shared.length < 2) continue;
    const names = shared.slice(0, 3).map((w) => w.charAt(0).toUpperCase() + w.slice(1));
    const id = "private-" + mine[a.i].id;
    topics.push({
      id,
      name: names.join(" · "),
      why: "dar un primer paso para " + a.v.action + " en grupo",
    });
    for (const b of [a, ...neighbors]) {
      used.add(b.i);
      wishes[b.i].topic = id;
    }
  }
  return { wishes, topics: topics.map((t) => ({ ...t, paused: paused(t.id) })) };
}
