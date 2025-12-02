import { db, pointRewardOPGiftCardStocks } from "@/db";
import { and, count, eq } from "drizzle-orm";

/**
 * [概要]
 * 指定商品のギフトコード在庫状況を集計
 *
 * [返却データ]
 * - total: 総登録数
 * - available: 未使用数
 * - used: 使用済み数
 */
export async function getOPGiftCardStockSummary(pointRewardId: string) {
  // 総登録数を取得（削除されていないもの）
  const [totalResult] = await db
    .select({ count: count() })
    .from(pointRewardOPGiftCardStocks)
    .where(
      and(
        eq(pointRewardOPGiftCardStocks.pointRewardId, pointRewardId),
        eq(pointRewardOPGiftCardStocks.deleted, false),
      ),
    );

  // 未使用数を取得（未アクティベートかつ削除されていない）
  const [availableResult] = await db
    .select({ count: count() })
    .from(pointRewardOPGiftCardStocks)
    .where(
      and(
        eq(pointRewardOPGiftCardStocks.pointRewardId, pointRewardId),
        eq(pointRewardOPGiftCardStocks.activated, false),
        eq(pointRewardOPGiftCardStocks.deleted, false),
      ),
    );

  // 使用済み数を取得（アクティベート済みかつ削除されていない）
  const [usedResult] = await db
    .select({ count: count() })
    .from(pointRewardOPGiftCardStocks)
    .where(
      and(
        eq(pointRewardOPGiftCardStocks.pointRewardId, pointRewardId),
        eq(pointRewardOPGiftCardStocks.activated, true),
        eq(pointRewardOPGiftCardStocks.deleted, false),
      ),
    );

  return {
    total: totalResult?.count || 0,
    available: availableResult?.count || 0,
    used: usedResult?.count || 0,
  };
}
