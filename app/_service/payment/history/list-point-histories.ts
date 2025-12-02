import { checkCurrentUser } from "@/core/lib/auth/user/current";
import { ForbiddenError } from "@/core/lib/exceptions";
import { checkUserAccess } from "@/core/lib/role/check-user-access";
import { type PageSizeEnum, maxPageSize } from "@/core/types/data-table";
import {
  db,
  merchantStores,
  paymentTransactions,
  payments,
  pointRewards,
} from "@/db";
import {
  PaymentTransactionVolumeTypeEnum,
  type PaymentType,
  PaymentTypeEnum,
} from "@/db/schema/payment.enum";
import { and, count, desc, eq, inArray, like, or } from "drizzle-orm";

/**
 * ポイント関連の取引履歴一覧を返す
 */
export async function listPointHistories({
  userAccountId,
  merchantId,
  page = 0,
  pageSize = 10,
  filter = {},
}: {
  userAccountId?: string; // 利用者アカウントID
  merchantId?: string; // 加盟店ID
  page?: number; // ページ番号。未指定の場合は0
  pageSize?: PageSizeEnum; // 1ページあたりの件数。未指定の場合は10
  filter?: {
    search?: string; // キーワードでの検索
    type?: PaymentType[]; // 取引種別
  };
}) {
  // 認証チェック
  await checkCurrentUser();

  // 認証チェック
  const user = await checkCurrentUser();
  // ユーザーの権限チェック（加盟店管理者とその上位権限のみ）
  if (merchantId) {
    // 加盟店IDが指定されていれば、加盟店レベルでの権限チェック
    checkUserAccess("merchant", {
      role: "ADMIN",
      user,
      merchantId,
    });
  } else {
    // 加盟店IDが指定されていなければ、プロバイダーレベルでの権限チェック
    checkUserAccess("provider", {
      role: "MEMBER",
      user,
    });
  }

  // レコード件数チェック
  if (pageSize > maxPageSize) {
    throw new ForbiddenError("ページサイズが大きすぎます");
  }

  const whereClause = and(
    // 利用者アカウントIDが指定されていれば、利用者アカウントIDで絞り込み
    userAccountId ? eq(payments.userAccountId, userAccountId) : undefined,
    // 取引種別がポイントのものに絞り込み
    eq(paymentTransactions.volumeType, PaymentTransactionVolumeTypeEnum.POINT),
    filter.search
      ? or(
          // 店舗名は部分一致
          like(merchantStores.name, `%${filter.search}%`),
          // 商品名は部分一致
          like(pointRewards.name, `%${filter.search}%`),
        )
      : undefined,
    filter.type?.length
      ? or(...filter.type.map((type) => eq(payments.type, type)))
      : undefined,
    inArray(payments.type, [
      PaymentTypeEnum.USE,
      PaymentTypeEnum.POINT_EVENT,
      PaymentTypeEnum.POINT_REWARD,
    ]),
  );

  // データの取得と全件数の取得を並列で行う
  const [pointList, [paymentCount]] = await db.batch([
    db
      .select({
        id: payments.id,
        paymentOrderId: payments.paymentOrderId, // 決済注文ID
        tranAt: payments.tranAt, // 取引日時
        merchantStoreId: payments.merchantStoreId, // 店舗ID
        merchantStoreName: merchantStores.name, // 店舗名
        pointRewardId: pointRewards.id, // ポイント交換商品ID
        pointRewardName: pointRewards.name, // ポイント交換商品名
        type: payments.type, // 区分
        point: payments.price, // ポイント
      })
      .from(payments)
      .leftJoin(merchantStores, eq(payments.merchantStoreId, merchantStores.id))
      .leftJoin(pointRewards, eq(payments.pointRewardId, pointRewards.id))
      .leftJoin(
        paymentTransactions,
        eq(payments.id, paymentTransactions.paymentId),
      )
      .where(whereClause)
      .limit(pageSize)
      .offset(page * pageSize)
      .orderBy(desc(payments.tranAt)),
    db
      .select({ count: count() })
      .from(payments)
      .leftJoin(merchantStores, eq(payments.merchantStoreId, merchantStores.id))
      .leftJoin(pointRewards, eq(payments.pointRewardId, pointRewards.id))
      .leftJoin(
        paymentTransactions,
        eq(payments.id, paymentTransactions.paymentId),
      )
      .where(whereClause),
  ]);

  return {
    payments: pointList,
    count: paymentCount.count,
  };
}

// 戻り値の型
export type ListPointHistoriesType = Awaited<
  ReturnType<typeof listPointHistories>
>;
