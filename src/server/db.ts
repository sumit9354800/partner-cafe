import "server-only";
import mysql, { type Pool, type PoolConnection, type ResultSetHeader, type RowDataPacket } from "mysql2/promise";
import { env } from "@/server/env";
import { MIGRATIONS } from "@/server/schema";

/**
 * MySQL connection. One small pool per server process, reused across
 * requests (and across hot reloads in development).
 */

type Globals = { __pcPool?: Pool; __pcReady?: Promise<void> };
const g = globalThis as unknown as Globals;

export class DatabaseNotConfigured extends Error {
  constructor() {
    super("DATABASE_URL is not set. Add it to .env.local (see .env.example).");
  }
}

function pool(): Pool {
  if (!env.databaseUrl) throw new DatabaseNotConfigured();
  if (!g.__pcPool) {
    g.__pcPool = mysql.createPool({
      uri: env.databaseUrl,
      // Shared hosting allows only a few connections per user
      connectionLimit: 5,
      waitForConnections: true,
      queueLimit: 0,
      enableKeepAlive: true,
      charset: "utf8mb4_unicode_ci",
      // Store and read every date as UTC
      timezone: "Z",
      dateStrings: false,
      supportBigNumbers: true,
    });
  }
  return g.__pcPool;
}

type Params = ReadonlyArray<unknown>;
type Executor = Pick<Pool, "query"> | Pick<PoolConnection, "query">;

/** Runs SELECT and returns rows. */
export async function select<T>(sql: string, params: Params = [], conn?: Executor): Promise<T[]> {
  await ready();
  const [rows] = await (conn ?? pool()).query<RowDataPacket[]>(sql, params as unknown[]);
  return rows as unknown as T[];
}

/** Runs SELECT and returns the first row, or undefined. */
export async function selectOne<T>(sql: string, params: Params = [], conn?: Executor): Promise<T | undefined> {
  return (await select<T>(sql, params, conn))[0];
}

/** Runs INSERT / UPDATE / DELETE. */
export async function run(sql: string, params: Params = [], conn?: Executor): Promise<ResultSetHeader> {
  await ready();
  const [res] = await (conn ?? pool()).query<ResultSetHeader>(sql, params as unknown[]);
  return res;
}

/** Runs `work` in a transaction: all of it is saved, or none of it. */
export async function transaction<T>(work: (conn: PoolConnection) => Promise<T>): Promise<T> {
  await ready();
  const conn = await pool().getConnection();
  try {
    await conn.beginTransaction();
    const out = await work(conn);
    await conn.commit();
    return out;
  } catch (e) {
    await conn.rollback().catch(() => {});
    throw e;
  } finally {
    conn.release();
  }
}

export function isDuplicateKey(e: unknown) {
  return typeof e === "object" && e !== null && (e as { code?: string }).code === "ER_DUP_ENTRY";
}

/* -------------------------------- Migrations -------------------------------- */

async function migrate() {
  const p = pool();
  await p.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
    id INT NOT NULL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    applied_at DATETIME(3) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
  const [rows] = await p.query<RowDataPacket[]>("SELECT id FROM schema_migrations");
  const done = new Set(rows.map((r) => Number(r.id)));
  for (const m of MIGRATIONS) {
    if (done.has(m.id)) continue;
    for (const statement of m.statements) await p.query(statement);
    // Two servers starting together may both get here; the second insert is harmless.
    await p.query("INSERT IGNORE INTO schema_migrations (id, name, applied_at) VALUES (?, ?, ?)", [
      m.id,
      m.name,
      new Date(),
    ]);
  }
}

/** Creates or updates the tables once per server process. */
export function ready(): Promise<void> {
  if (!g.__pcReady) {
    g.__pcReady = migrate().catch((e) => {
      g.__pcReady = undefined; // try again on the next request
      throw e;
    });
  }
  return g.__pcReady;
}

/** For the setup script: closes the pool so the process can exit. */
export async function closeDb() {
  await g.__pcPool?.end();
  g.__pcPool = undefined;
  g.__pcReady = undefined;
}
