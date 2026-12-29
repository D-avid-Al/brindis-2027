import { test } from "node:test";
import { DatabaseSync } from "node:sqlite";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { service, Refused } from "../lib/service.ts";
import { classify } from "../lib/afinidad.ts";
import { prominence, visibleTotals } from "../lib/temas.ts";

function session() {
  const store = new DatabaseSync(":memory:");
  for (const f of readdirSync("drizzle")
    .filter((x) => x.endsWith(".sql"))
    .sort()) {
    store.exec(readFileSync("drizzle/" + f, "utf8"));
    if (f.startsWith("0000")) {
      store.exec("INSERT INTO wishes VALUES('prev','legacy','Correr 5 km',NULL,0)");
    }
  }
  const db = {
    prepare(sql: string) {
      const stmt = store.prepare(sql);
      return {
        bind(...params: (string | number | null)[]) {
          return {
            async all() {
              return { results: stmt.all(...params) };
            },
            async first() {
              return stmt.get(...params) ?? null;
            },
            async run() {
              return { meta: stmt.run(...params) };
            },
          };
        },
      };
    },
    async batch(queries: {run:()=>Promise<unknown>}[]) {
      store.exec("BEGIN");
      try { const result=await Promise.all(queries.map(q=>q.run())); store.exec("COMMIT"); return result; }
      catch (error) { store.exec("ROLLBACK"); throw error; }
    },
  } as unknown as D1Database;
  const user = (uid: string, facilitator = false, previewExamples = false) =>
    service(db, { uid, facilitator }, { previewExamples });
  const a = user("persona-1"),
    b = user("persona-2"),
    admin = user("facilitacion", true);
  async function add(s: typeof a, body: string) {
    await s.mutate({ op: "add", body, topic: "run", accept: true, shared_topic: "run" });
    return (await s.snapshot()).wishes[0].id;
  }
  const totals = async () => (await user("observador").snapshot()).totals;
  const contribute = (s: typeof a, id: string, topic = "run") =>
    s.mutate({ op: "contribute", id, topic, accept: true });
  return { a, b, admin, user, add, totals, contribute };
}

test("No admite el mismo deseo de una persona, pero sí de personas distintas",async()=>{
 const {a,b}=session();
 await a.mutate({op:"add",body:"Aprender TypeScript",share:true});
 await assert.rejects(()=>a.mutate({op:"add",body:"  aprender   typescript  ",share:true}),/Ya tenés ese deseo/);
 await b.mutate({op:"add",body:"Aprender TypeScript",share:true});
 assert.equal((await a.snapshot()).wishes.length,1);
 assert.equal((await b.snapshot()).wishes.length,1);
 await a.mutate({op:"add",body:"Aprender Python"});
 const other=(await a.snapshot()).wishes.find(w=>w.body==="Aprender Python")!;
 await assert.rejects(()=>a.mutate({op:"edit",id:other.id,body:"Aprender TypeScript"}),/Ya tenés ese deseo/);
 assert.equal((await a.snapshot()).totals.find(t=>t.id==="typescript")?.count,2);
});

test("La migración, guardar y un aporte inválido no publican nada", async () => {
  const { a, b, admin, user, add, totals, contribute } = session();
  const id = await add(a, "Correr mis primeros 5 km en una calle secreta");
  const view = await user("legacy").snapshot();
  assert.equal(view.wishes[0].body, "Correr 5 km");
  assert.equal(view.wishes[0].sharedTopic, null);
  assert.deepEqual(view.circles, []);
  await assert.rejects(() => a.mutate({ op: "contribute", topic: "run", id }), Refused);
  await assert.rejects(() => contribute(b, id), Refused);
  await assert.rejects(() => contribute(admin, id), Refused);
  await assert.rejects(() => contribute(a, id, "garden"), Refused);
  assert.deepEqual(await totals(), []);
  await contribute(a, id);
  for (const outsider of [b, admin]) {
    const s = await outsider.snapshot();
    assert.deepEqual(s.totals, [{ id: "run", count: 1, name: "Correr" }]);
    assert.deepEqual(s.wishes, []);
    assert.equal(JSON.stringify(s).includes("persona-1"), false);
    assert.equal(JSON.stringify(s).includes("calle secreta"), false);
    assert.equal(JSON.stringify(s).includes(id), false);
  }
  assert.equal((await a.snapshot()).circles.length, 0);
});

test("Cuentan personas distintas. Editar, borrar y retirar recalculan sin volver a compartir", async () => {
  const { a, b, user, add, totals, contribute } = session();
  const one = await add(a, "Correr 5 km"),
    again = await add(a, "Salir a trotar"),
    two = await add(b, "Empezar a correr");
  for (const key of [one, again, one]) await contribute(a, key);
  assert.deepEqual(await totals(), [{ id: "run", count: 1, name: "Correr" }]);
  await contribute(b, two);
  assert.equal((await totals())[0].count, 2);
  await b.mutate({ op: "delete", id: one });
  await b.mutate({ op: "edit", id: again, body: "Nadar más" });
  assert.equal((await totals())[0].count, 2);
  await a.mutate({ op: "delete", id: one });
  assert.equal((await totals())[0].count, 2);
  await a.mutate({ op: "edit", id: again, body: "Cultivar tomates en el balcón", accept: true });
  assert.deepEqual(await totals(), [{ id: "run", count: 1, name: "Correr" }]);
  assert.equal((await user("persona-1").snapshot()).wishes[0].topic, "garden");
  await assert.rejects(() => contribute(a, again), Refused);
  await contribute(a, again, "garden");
  assert.equal((await totals()).length, 2);
  await b.mutate({ op: "delete", id: two });
  assert.equal((await totals())[0].id, "garden");
  await b.mutate({ op: "retract", topic: "garden", uid: "persona-1" });
  assert.equal((await totals()).length, 1);
  await a.mutate({ op: "retract", topic: "garden" });
  assert.deepEqual(await totals(), []);
  assert.equal((await a.snapshot()).wishes.length, 1);
});

test("Las etiquetas sensibles, dudosas, propias y propuestas libres no entran al mural", async () => {
  const { a, admin, add, totals, contribute } = session();
  for (const body of [
    "Correr con un diagnóstico",
    "Correr con sol@example.org",
    "Correr 5 km o nadar",
    "Correr un programa",
    "Tal vez corra",
    "Correr riesgos",
    "No quiero correr",
    "Hacer velas de soja",
    "Fabricar velas de soja",
  ]) {
    const id = await add(a, body);
    await assert.rejects(() => contribute(a, id), Refused, body);
    await assert.rejects(() => contribute(a, id, "private-" + id), Refused);
  }
  assert.deepEqual(await totals(), []);
  const id = await add(a, "Quiero salir a trotar");
  await contribute(a, id);
  await admin.mutate({ op: "moderate", kind: "topic", id: "run", paused: true });
  assert.deepEqual(await totals(), []);
  await assert.rejects(() => contribute(a, id), Refused);
  await a.mutate({ op: "retract", topic: "run" });
  await admin.mutate({ op: "moderate", kind: "topic", id: "run", paused: false });
  assert.deepEqual(await totals(), []);
  await contribute(a, id);
  await a.mutate({ op: "setTopic", id, topic: "none" });
  assert.deepEqual(await totals(), []);
  assert.deepEqual(
    visibleTotals(
      [
        { topic: "custom-personal", participants: 15 },
        { topic: "private-x", participants: 2 },
      ],
      () => false,
    ),
    [],
  );
});

test("Un mismo objetivo en español comparte tema, con escala legible y sin confundir usos", () => {
  for (const s of [
    "Correr 5 km",
    "Correr 5 kilómetros",
    "Empezar a correr",
    "Volver a trotar",
    "Hacer mis primeros 5K",
  ])
    assert.equal(classify(s), "run", s);
  for (const s of [
    "Correr unos scripts",
    "Correr la fecha de una entrega",
    "No correr más",
    "Correr la cortina",
    "Quiero correr y nadar",
    "Viajar 5 km en bici",
    "Correr un informe",
    "Dejar el running",
    "Correr una query",
  ])
    assert.notEqual(classify(s), "run", s);
  assert.ok(prominence(4) > prominence(1) && prominence(9) > prominence(4));
  assert.equal(prominence(1), 0);
  assert.equal(prominence(100000), 1);
});

test("Las alternativas y negaciones no recomiendan un grupo ni habilitan aportes automáticos", async () => {
  const { a, add, contribute, totals } = session();
  for (const text of [
    "Quiero correr y nadar",
    "Correr o nadar",
    "Nadar y correr",
    "No tengo ganas de nadar",
    "Ya no quiero nadar",
    "Me gustaría hacer una maratón de series",
    "Practicar inglés para escribir mejor",
  ]) {
    const id = await add(a, text);
    assert.equal((await a.snapshot()).wishes[0].topic, null, text);
    await assert.rejects(() => contribute(a, id, "swim"), Refused, text);
  }
  assert.deepEqual(await totals(), []);
});

test("Una sola intención admite distintas frases y unidades de distancia", () => {
  for (const text of [
    "Quiero correr",
    "En 2027 me gustaría correr",
    "Voy a correr cinco kilómetros",
    "Correr una carrera de 5 km",
    "Correr 5 kms",
    "Correr y trotar",
  ]) {
    assert.equal(classify(text), "run", text);
  }
  assert.equal(classify("Correr el horario de la clase"), null);
  assert.equal(classify("Quiero correr más riesgos"), null);
  assert.equal(classify("Plantar tomates y lechuga en el balcón"), "garden");
  assert.equal(classify("Mejorar mi pronunciación y soltarme en las calls en inglés"), "english");
});

test("Los ejemplos dependen del entorno del servidor, nunca del navegador ni del mural", async () => {
  const { user, a, admin, totals } = session();
  const dev = user("demo", false, true);
  const example = (await dev.snapshot()).circles.find((c) => c.id === "cafe");
  assert.equal(example?.demo, true);
  assert.equal(example?.count, 0);
  const attempt = { op: "join", id: "cafe", accept: true, alias: "Nube", previewExamples: true };
  await assert.rejects(a.mutate(attempt), Refused);
  await assert.rejects(admin.mutate(attempt), Refused);
  await dev.mutate(attempt);
  const existing = user("demo");
  assert.equal((await existing.room("cafe")).members.length, 1);
  assert.equal((await existing.snapshot()).circles[0].count, 1);
  assert.deepEqual((await a.snapshot()).circles, []);
  assert.deepEqual(await totals(), []);
});

test("Mantener el texto de un deseo no retira el tema. Una edición real lo deja privado", async () => {
  const { a, add, totals, contribute } = session();
  const id = await add(a, "Correr 5 km");
  await contribute(a, id);
  await a.mutate({ op: "edit", id, body: "  Correr  5 km  " });
  assert.equal((await totals())[0].count, 1);
  await a.mutate({ op: "edit", id, body: "Salir a trotar cada semana" });
  assert.deepEqual(await totals(), []);
  const { wishes } = await a.snapshot();
  assert.equal(wishes[0].sharedTopic, null);
  assert.equal(wishes[0].topic, "run");
});

test("El mural limita la jerarquía visual y conserva cada intención minoritaria", () => {
  const rows = [
    { topic: "run", participants: 95 },
    { topic: "garden", participants: 3 },
    { topic: "bike", participants: 1 },
    { topic: "read", participants: 2 },
    { topic: "english", participants: 11 },
    { topic: "swim", participants: 1 },
    { topic: "walk", participants: 0 },
    { topic: "private-idea", participants: 9 },
  ];
  const totals = visibleTotals(rows, () => false);
  assert.equal(totals.length, 6);
  assert.deepEqual(
    totals.map((item) => item.count),
    [95, 11, 3, 2, 1, 1],
  );
  assert.equal(prominence(95), 1);
  assert.equal(prominence(2) > prominence(1), true);
  assert.equal(prominence(2) < prominence(3), true);
});

test("Sin identidad no se puede leer la lista ni facilitar", () => {
  const { user } = session();
  assert.throws(
    () => user("", true, true),
    (err: unknown) => err instanceof Refused && err.status === 401,
  );
});

test("La prominencia distingue temas grandes sin truncar los recuentos", () => {
  assert.ok(prominence(20, 200) < prominence(200, 200));
  assert.equal(prominence(200, 200),1);
});
