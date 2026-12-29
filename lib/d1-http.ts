/** Server-only D1 REST transport for the Vercel deployment. */
type Parameter = string | number | null;
type Query = { sql: string; params: Parameter[] };
type QueryResult = { success: boolean; results?: Record<string, unknown>[]; meta?: { changes?: number } };
type Config = { accountId: string; databaseId: string; apiToken: string };

function parameter(value: unknown): Parameter {
  if (value === null || typeof value === "string") return value;
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "boolean") return Number(value);
  throw new Error("Unsupported database parameter");
}

export function createRemoteD1(config: Config, request: typeof fetch = fetch): D1Database {
  if (!/^[a-f0-9]{32}$/i.test(config.accountId) || !/^[a-f0-9-]{36}$/i.test(config.databaseId) || !config.apiToken.trim()) {
    throw new Error("Invalid D1 configuration");
  }
  const url = `https://api.cloudflare.com/client/v4/accounts/${config.accountId}/d1/database/${config.databaseId}/query`;
  const marker = new WeakMap<object, Query>();
  async function execute(queries: Query[]): Promise<QueryResult[]> {
    if (!queries.length) return [];
    const response = await request(url, {
      method: "POST",
      headers: { authorization: `Bearer ${config.apiToken}`, "content-type": "application/json" },
      body: JSON.stringify(queries.length === 1 ? queries[0] : { batch: queries }),
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) throw new Error("Database request failed");
    const data = await response.json() as { success?: boolean; result?: QueryResult[] };
    if (!data.success || !Array.isArray(data.result) || data.result.length !== queries.length || data.result.some(r => !r.success)) {
      throw new Error("Database statement failed");
    }
    return data.result;
  }
  function statement(query: Query) {
    const stmt = {
      bind(...args: unknown[]) { return statement({ sql: query.sql, params: args.map(parameter) }); },
      async all() { const [r] = await execute([query]); return { ...r, results: r.results ?? [] }; },
      async first() { const [r] = await execute([query]); return r.results?.[0] ?? null; },
      async run() { const [r] = await execute([query]); return { ...r, meta: { ...r.meta, changes: r.meta?.changes ?? 0 } }; },
    };
    marker.set(stmt, query);
    return stmt;
  }
  return {
    prepare(sql: string) { return statement({ sql, params: [] }); },
    batch(statements: object[]) {
      const queries = statements.map(stmt => {
        const query = marker.get(stmt);
        if (!query) throw new Error("Unknown database statement");
        return query;
      });
      return execute(queries);
    },
  } as unknown as D1Database;
}

export function configuredD1(): D1Database | null {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const databaseId = process.env.BRINDIS_D1_DATABASE_ID;
  const apiToken = process.env.BRINDIS_D1_API_TOKEN;
  return accountId && databaseId && apiToken ? createRemoteD1({ accountId, databaseId, apiToken }) : null;
}
