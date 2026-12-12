import { fileURLToPath, pathToFileURL } from "node:url";
import dotenv from "dotenv";
import { defineConfig } from "drizzle-kit";
import { resolve } from "pathe";
import { DEFAULT_DB_FILE_NAME } from "./src/constants";

const serverDir = fileURLToPath(new URL("../../apps/server/", import.meta.url));

dotenv.config({
  path: resolve(serverDir, ".env"),
});

const dbPath = resolve(
  serverDir,
  process.env.DB_FILE_NAME || DEFAULT_DB_FILE_NAME
);

export default defineConfig({
  dbCredentials: {
    url: pathToFileURL(dbPath).href,
  },
  dialect: "sqlite",
  out: "./db-migrations",
  schema: "./src/schema",
});
