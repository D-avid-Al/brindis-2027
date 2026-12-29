import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { readFileSync, readdirSync } from "node:fs";
import { createRemoteD1 } from "../lib/d1-http.ts";
import { service } from "../lib/service.ts";

const cfg = { accountId: "a".repeat(32), databaseId: "11111111-1111-4111-8111-111111111111", apiToken: "test-token-not-real" };
test("Vercel transport preserves private wishes, parameter values and batch requests", async () => {
  const sqlite = new DatabaseSync(":memory:");
  for (const f of readdirSync("drizzle").filter(f => f.endsWith(".sql")).sort()) sqlite.exec(readFileSync("drizzle/" + f, "utf8"));
  const calls: { sql: string; params: SQLInputValue[] }[][] = [];
  const mock: typeof fetch = async (url, init) => {
    assert.match(String(url), /^https:\/\/api\.cloudflare\.com\/client\/v4\/accounts\//);
    assert.equal(new Headers(init?.headers).get("authorization"), "Bearer " + cfg.apiToken);
    const body = JSON.parse(String(init?.body));
    const batch = body.batch ?? [body];
    calls.push(batch);
    assert.ok(batch.every((q: {params:unknown[]})=>q.params.every(p=>typeof p==="string")));
    sqlite.exec("BEGIN");
    try {
      const result = batch.map((q: { sql: string; params: SQLInputValue[] }) => {
        const stmt = sqlite.prepare(q.sql);
        if (/^\s*(select|with)\b/i.test(q.sql)) return { success: true, results: stmt.all(...q.params), meta: { changes: 0 } };
        return { success: true, results: [], meta: { changes: Number(stmt.run(...q.params).changes) } };
      });
      sqlite.exec("COMMIT");
      return Response.json({ success: true, result });
    } catch (e) { sqlite.exec("ROLLBACK"); throw e; }
  };
  const db = createRemoteD1(cfg, mock);
  const a = service(db, { uid: "first", facilitator: false });
  const b = service(db, { uid: "second", facilitator: false });
  await a.mutate({ op: "add", body: "Quiero practicar inglés con confianza" });
  const wish = (await a.snapshot()).wishes[0];
  assert.ok(wish.id);
  assert.equal((await b.snapshot()).wishes.length, 0);
  await b.mutate({ op: "delete", id: wish.id });
  assert.equal((await a.snapshot()).wishes.length, 1);
  await a.mutate({ op: "contribute", id: wish.id, topic: "english", accept: true });
  assert.equal((await b.snapshot()).totals[0].count, 1);
  assert.ok(calls.some(batch => batch.some(q => q.sql.includes("NULL"))));
  const results = await db.batch([db.prepare("SELECT ? AS n, '?' AS literal").bind(1), db.prepare("SELECT ? AS n").bind(2)]);
  assert.equal((results[0].results[0] as {n:number;literal:string}).n,1);
  assert.equal((results[0].results[0] as {n:number;literal:string}).literal,"?");
  assert.ok(calls.some(batch => batch.length === 2));
});

test("HTTP transport fails closed for missing or invalid database replies", async () => {
  const db = createRemoteD1(cfg, async () => Response.json({ success: false, result: null }, { status: 403 }));
  await assert.rejects(() => db.prepare("SELECT 1").all(), /Database request failed/);
  assert.throws(() => createRemoteD1({ ...cfg, apiToken: "" }), /Invalid D1 configuration/);
});
