import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres"
import { Pool } from "pg"

import * as schema from "./schema"

const globalForDb = globalThis as unknown as {
  planarPool?: Pool
  planarDb?: NodePgDatabase<typeof schema>
}

export function isDatabaseConfigured() {
  return Boolean(process.env.DATABASE_URL?.trim())
}

function getPool() {
  if (!globalForDb.planarPool) {
    const connectionString = process.env.DATABASE_URL
    if (!connectionString) {
      throw new Error("DATABASE_URL is not configured.")
    }
    globalForDb.planarPool = new Pool({
      connectionString,
      max: 10,
    })
  }
  return globalForDb.planarPool
}

export function getDb() {
  if (!globalForDb.planarDb) {
    globalForDb.planarDb = drizzle(getPool(), { schema })
  }
  return globalForDb.planarDb
}

export type Database = NodePgDatabase<typeof schema>
