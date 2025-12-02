import { opGiftConfig } from "@/app/_config/op-gift/config";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, pointRewardOPGiftAlerts, pointRewardOPGiftCardStocks } from "@/db";
import { and, eq } from "drizzle-orm";

/**
 * OPギフトコード在庫情報を返す
 *
 * @param pointRewardId - ポイント交換商品ID
 * @returns
 */
export async function getOPGiftCardStockInfo(pointRewardId: string) {
  // 現在のユーザーを取得
  const user = await checkCurrentUser();

  // アクセス権限をチェック
  await checkUserAccess("provider", {
    user,
    role: "ADMIN",
  });

  // OPギフトコード在庫情報を取得（pointRewardIdでフィルタ）
  const opGiftCardStockInfo = await db
    .select({
      activated: pointRewardOPGiftCardStocks.activated,
    })
    .from(pointRewardOPGiftCardStocks)
    .where(
      and(
        eq(pointRewardOPGiftCardStocks.pointRewardId, pointRewardId),
        eq(pointRewardOPGiftCardStocks.deleted, false),
      ),
    );

  // 商品のアラート閾値を取得（pointRewardOPGiftAlertsテーブルから）
  const alertSetting = await db
    .select({
      alertThreshold: pointRewardOPGiftAlerts.alertThreshold,
    })
    .from(pointRewardOPGiftAlerts)
    .where(eq(pointRewardOPGiftAlerts.pointRewardId, pointRewardId))
    .get();

  // 全カード数
  const total = opGiftCardStockInfo.length;

  // アクティベートされたカードの数
  const activated = opGiftCardStockInfo.filter((card) => card.activated).length;

  // 有効なカードの残り数
  const validStock = opGiftCardStockInfo.filter(
    (card) => !card.activated,
  ).length;

  return {
    total,
    activated,
    stock: validStock,
    alert:
      alertSetting?.alertThreshold ?? opGiftConfig.defaultStockAlertThreshold,
  };
}

export type GetOPGiftCardStockInfoType = Awaited<
  ReturnType<typeof getOPGiftCardStockInfo>
>;
