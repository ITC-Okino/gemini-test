import type { TablesRelationalConfig } from "drizzle-orm";
import type { SQLiteTransaction } from "drizzle-orm/sqlite-core";

export type TransactionType = SQLiteTransaction<
  "async",
  unknown,
  Record<string, unknown>,
  TablesRelationalConfig
>;
