import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { Refused, service } from "../lib/service.ts";

// Use Wrangler's installed emulator. No application credentials or external bindings.
const requireLocal = createRequire(import.meta.url);
const { Miniflare } = createRequire(requireLocal.resolve("wrangler"))("miniflare");

test("D1 local · participación voluntaria entre dos perfiles y un facilitador", async (t) => {
  const mf = new Miniflare({
    cf: false,
    telemetry: { enabled: false },
    host: "127.0.0.1",
    port: 0,
    modules: true,
    script: "export default { fetch() { return new Response(null, { status: 404 }) } }",
    d1Databases: ["DB"],
    d1Persist: false,
  });
  t.after(() => mf.dispose());
  const db = await mf.getD1Database("DB");
  const migrations = new URL("../drizzle/", import.meta.url);
  for (const name of readdirSync(migrations)
    .filter((n) => n.endsWith(".sql"))
    .sort()) {
    const sql = readFileSync(new URL(name, migrations), "utf8");
    for (const query of sql
      .split("--> statement-breakpoint")
      .map((q) => q.trim())
      .filter(Boolean)) {
      await db.prepare(query).run();
    }
    if (name.startsWith("0000_")) {
      await db
        .prepare("INSERT INTO wishes (id, uid, body, created) VALUES (?,?,?,?)")
        .bind("previous", "test-luna", "Correr 5 km", 1)
        .run();
    }
  }

  const as = (uid, facilitator = false) => service(db, { uid, facilitator });
  const luna = as("test-luna"),
    sol = as("test-sol"),
    mod = as("test-facilitacion", true);
  const counts = async () => (await mod.snapshot()).totals.map((item) => [item.id, item.count]);
  const add = async (user, body) => {
    await user.mutate({ op: "add", body });
    return (await user.snapshot()).wishes.find((wish) => wish.body === body);
  };
  const optIn = (user, { id, topic }) => user.mutate({ op: "contribute", id, topic, accept: true });
  const previous = (await luna.snapshot()).wishes[0];
  assert.equal(previous.sharedTopic, null);
  const run = await add(luna, "Empezar a correr con mi amiga");
  const jog = await add(sol, "Quiero salir a trotar cada sábado");
  const uncertain = await add(sol, "Me gustaría tener más tiempo para lo que importa");
  const sensitive = await add(sol, "Correr luego de mi diagnóstico");
  assert.deepEqual(
    [previous.topic, run.topic, jog.topic, uncertain.topic, sensitive.topic],
    ["run", "run", "run", null, null],
  );
  assert.deepEqual(await counts(), []);
  await assert.rejects(optIn(sol, previous), Refused);
  await assert.rejects(optIn(mod, run), Refused);
  await assert.rejects(optIn(sol, { ...sensitive, topic: "run" }), Refused);
  await assert.rejects(optIn(sol, { ...uncertain, topic: "run" }), Refused);
  await optIn(luna, previous);
  await optIn(luna, run);
  assert.deepEqual(await counts(), [["run", 1]]);
  await optIn(sol, jog);
  assert.deepEqual(await counts(), [["run", 2]]);
  for (const outsider of [mod, sol]) {
    const snapshot = await outsider.snapshot();
    for (const forbidden of ["test-luna", run.id, run.body, previous.body]) {
      assert.equal(JSON.stringify(snapshot).includes(forbidden), false);
    }
    assert.equal(snapshot.circles.length, 0);
  }

  await sol.mutate({ op: "edit", id: jog.id, body: "Cultivar tomates en mi balcón" });
  const garden = (await sol.snapshot()).wishes.find((w) => w.id === jog.id);
  assert.deepEqual([garden.topic, garden.sharedTopic], ["garden", null]);
  assert.deepEqual(await counts(), [["run", 1]]);
  await assert.rejects(optIn(sol, jog), Refused);
  await optIn(sol, garden);
  assert.deepEqual(
    new Map(await counts()),
    new Map([
      ["run", 1],
      ["garden", 1],
    ]),
  );
  await sol.mutate({ op: "delete", id: garden.id });
  assert.deepEqual(await counts(), [["run", 1]]);
  await luna.mutate({ op: "retract", topic: "run" });
  assert.deepEqual(await counts(), []);

  const circle = await luna.mutate({
    op: "create",
    topic: "run",
    title: "Parque en grupo",
    goal: "Alternar caminata y trote los sábados",
    alias: "Sauce",
    accept: true,
  });
  assert.deepEqual(await counts(), []);
  for (const outsider of [sol, mod]) await assert.rejects(outsider.room(circle), Refused);
  const join = { op: "join", id: circle, alias: "Tilo" };
  await assert.rejects(sol.mutate(join), Refused);
  await sol.mutate({ ...join, accept: true });
  await sol.mutate({ op: "step", circle, body: "Elegir un recorrido de 1 km", volunteer: true });
  const step = (await luna.room(circle)).steps[0];
  assert.equal(step.alias, "Tilo");
  const complete = { op: "complete", id: step.id, circle, done: true };
  await assert.rejects(luna.mutate(complete), Refused);
  await sol.mutate(complete);
  const plan = await as("test-luna").room(circle);
  assert.equal(plan.steps[0].done, 1);
  assert.equal(JSON.stringify(plan).includes(run.body), false);
  assert.equal(JSON.stringify(await mod.snapshot()).includes(step.body), false);
  assert.deepEqual(await counts(), []);
  await sol.mutate({ op: "leave", circle });
  await assert.rejects(sol.room(circle), Refused);
  assert.equal((await luna.room(circle)).steps[0].alias, null);
  assert.equal((await mod.snapshot()).wishes.length, 0);
});
