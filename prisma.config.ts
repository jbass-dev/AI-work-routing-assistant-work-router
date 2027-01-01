import "dotenv/config";
import { defineConfig, env } from "prisma/config";

// Used by the Prisma command line (migrations). Uses Neon's direct connection.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: env("DIRECT_URL") },
});
