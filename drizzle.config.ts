import { existsSync } from "node:fs"
import { defineConfig } from "drizzle-kit"

if (existsSync(".env.local")) {
  process.loadEnvFile(".env.local")
}

export default defineConfig({
  out: "./drizzle",
  schema: "./src/db/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    url:
      process.env.DATABASE_URL ??
      "postgresql://postgres:postgres@localhost:5432/lumenui",
  },
})
