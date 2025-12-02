import { defineConfig } from "drizzle-kit";
import { isTest } from "./core/lib/utils/process";

let TURSO_CONNECTION_URL: string;
let TURSO_AUTH_TOKEN: string;

if (isTest) {
  TURSO_CONNECTION_URL = "http://localhost:8082";
  TURSO_AUTH_TOKEN = "dummy";
} else {
  TURSO_CONNECTION_URL = process.env.TURSO_CONNECTION_URL;
  TURSO_AUTH_TOKEN = process.env.TURSO_AUTH_TOKEN;
}

export default defineConfig({
  schema: "./db/schema",
  out: "./db/migrations",
  dialect: "turso",
  dbCredentials: {
    url: TURSO_CONNECTION_URL,
    authToken: TURSO_AUTH_TOKEN,
  },
});
