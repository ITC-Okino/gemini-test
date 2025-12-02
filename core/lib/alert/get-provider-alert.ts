import { db, providerAlerts } from "@/db";
import { asc } from "drizzle-orm";

/**
 * 自治体のアラート設定を取得します。
 *
 * @note
 * 自治体１つにつき１つのアラート設定が存在する仕様だが、自治体テーブルが存在しないため、複数アラートが存在してしまう可能性がある。\
 * そのため、最も古いアラート設定を主とすることで、一意のアラート設定として扱う。
 */
export function getProviderAlert() {
  return db
    .select()
    .from(providerAlerts)
    .orderBy(asc(providerAlerts.createdAt))
    .get();
}
