import { db } from "../index";

/**
 * DBのヘルスチェック用
 */
export async function dbHealthCheck() {
  await db.run("SELECT 1");
  return true;
}
