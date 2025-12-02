import { db, providerAlerts } from "@/db";
import { asc, eq } from "drizzle-orm";

/**
 * 自治体のカード在庫アラートを更新または作成します。
 *
 * @note
 * 自治体１つにつき１つのアラート設定が存在する仕様だが、自治体テーブルが存在しないため、複数アラートが存在してしまう可能性がある。\
 * そのため、最も古いアラート設定を主とすることで、一意のアラート設定として扱う。
 */
export async function upsertProviderAlert(props: {
  create: typeof providerAlerts.$inferInsert;
  update: Partial<typeof providerAlerts.$inferInsert>;
}) {
  const isExistsCard = await db
    .select({ id: providerAlerts.id })
    .from(providerAlerts)
    .orderBy(asc(providerAlerts.createdAt))
    .get();

  // 既にカード在庫アラートが存在する場合は更新
  if (isExistsCard) {
    return db
      .update(providerAlerts)
      .set(props.update)
      .where(eq(providerAlerts.id, isExistsCard.id))
      .returning()
      .then(([result]) => result);
  }

  // カード在庫アラートが存在しない場合は作成
  return db
    .insert(providerAlerts)
    .values(props.create)
    .returning()
    .then(([result]) => result);
}
