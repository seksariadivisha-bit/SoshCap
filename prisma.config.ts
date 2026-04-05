import "dotenv/config";
import { defineConfig } from "prisma/config";

const url = process.env.DATABASE_URL ?? '';
const isProd = url.startsWith('postgres');

export default defineConfig({
  schema: isProd ? "prisma/schema.prod.prisma" : "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
});
