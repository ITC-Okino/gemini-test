import { getProviderAlert } from "@/core/lib/alert/get-provider-alert";
import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { db, providerAlerts, providerCardStocks } from "@/db";
import { eq } from "drizzle-orm";
import { defaultProviderCardStockAlert } from "../update/config";

/**
 * 企業のカード在庫情報を返す
 * @returns
 */
export async function getProviderCardStockInfo() {
  // 現在のユーザーを取得
  const user = await checkCurrentUser();

  // アクセス権限をチェック
  await checkUserAccess("provider", {
    user,
    role: "ADMIN",
  });

  // カード在庫情報を取得
  const providerCardStockInfo = await db
    .select({
      invalid: providerCardStocks.invalid,
      activated: providerCardStocks.activated,
    })
    .from(providerCardStocks)
    .where(eq(providerCardStocks.deleted, false));

  // providerのカードアラート閾値を取得
  const alert = await getProviderAlert();
  if (!alert) {
    // デフォルトデータを作成
    await db.insert(providerAlerts).values({
      cardStock: defaultProviderCardStockAlert,
    });
  }

  // 全カード枚数
  const total = providerCardStockInfo.length;

  // 無効なカードの枚数
  const invalid = providerCardStockInfo.filter((card) => card.invalid).length;

  // アクティベートされたカードの枚数
  const activated = providerCardStockInfo.filter(
    (card) => card.activated,
  ).length;

  // 有効なカードの残りの枚数
  const validStock = providerCardStockInfo.filter(
    (card) => !card.invalid && !card.activated,
  ).length;

  return {
    total,
    activated,
    invalid,
    stock: validStock,
    alert: alert?.cardStock ?? defaultProviderCardStockAlert,
  };
}

export type GetProviderCardStockInfoType = Awaited<
  ReturnType<typeof getProviderCardStockInfo>
>;
