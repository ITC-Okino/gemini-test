import { checkUserWithAccount } from "@/app/(user)/_service/provider/check-user-with-account.ts";
import { siteConfig } from "@/app/_config/site-config";
import { DateTime } from "@/core/lib/date";
import {
  db,
  merchantStores,
  merchants,
  payments,
  pointRewardUsage,
  pointRewards,
  providerDivisions,
} from "@/db";
import { PaymentStatusEnum, PaymentTypeEnum } from "@/db/enum";
import {
  and,
  asc,
  desc,
  eq,
  gte,
  isNotNull,
  isNull,
  like,
  or,
} from "drizzle-orm";

// 並び替え条件を決定
const getOrderBy = (sort?: string) => {
  switch (sort) {
    case "store":
      // 使えるお店順（対照加盟店名での並び替え）
      return [
        asc(merchants.name),
        desc(pointRewards.createdAt), // 同順位の場合は新着順
      ];
    case "points-high":
      // ポイントが多い順
      return [
        desc(pointRewards.requiredPoint),
        desc(pointRewards.createdAt), // 同順位の場合は新着順
      ];
    case "points-low":
      // ポイントが少ない順
      return [
        asc(pointRewards.requiredPoint),
        desc(pointRewards.createdAt), // 同順位の場合は新着順
      ];
    default:
      // 新着順（デフォルト）
      return [desc(payments.tranAt)];
  }
};

/**
 * [概要]
 * ポイント交換履歴一覧を返す
 */
export async function listPaymentsWithPointReward({
  filter = {},
}: {
  filter?: {
    isUsableOnly?: boolean; // つかえるクーポンのみを取得するかどうか
    search?: string; // 検索ワード
    sort?: string; // 並び替え
  };
} = {}) {
  // ユーザーチェック・取得
  const user = await checkUserWithAccount();

  // つかえるクーポンのみを取得するかどうか
  const isUsableOnly = filter.isUsableOnly ?? false;

  // 決済情報を取得
  return db
    .select({
      id: payments.id,
      type: payments.type,
      tranAt: payments.tranAt,
      paymentOrderId: payments.paymentOrderId,
      reward: {
        id: pointRewards.id,
        name: pointRewards.name,
        image: pointRewards.image,
        category: pointRewards.category,
        validUntil: pointRewards.validUntil,
        createdByMerchantId: pointRewards.createdByMerchantId,
      },
      providerDivision: {
        name: providerDivisions.name,
      },
      merchant: {
        name: merchants.name,
      },
      store: {
        name: merchantStores.name,
      },
      pointRewardUsage: {
        used: pointRewardUsage.used,
      },
    })
    .from(payments)
    .innerJoin(pointRewards, eq(payments.pointRewardId, pointRewards.id))
    .leftJoin(merchants, eq(pointRewards.merchantId, merchants.id))
    .leftJoin(
      merchantStores,
      eq(pointRewards.merchantStoreId, merchantStores.id),
    )
    .leftJoin(
      pointRewardUsage,
      eq(payments.pointRewardUsageId, pointRewardUsage.id),
    )
    .leftJoin(
      providerDivisions,
      eq(pointRewards.providerDivisionId, providerDivisions.id),
    )
    .where(
      and(
        // ユーザーIDと一致する決済情報を取得
        eq(payments.userAccountId, user.userAccount.id),

        // 決済情報のステータスが成功している決済情報を取得
        eq(payments.status, PaymentStatusEnum.SUCCESS),

        // ポイント交換の決済情報を取得
        eq(payments.type, PaymentTypeEnum.POINT_REWARD),

        // PaymentOrderId が存在する決済情報を取得
        isNotNull(payments.paymentOrderId),

        // つかえるクーポンのみを取得する場合
        isUsableOnly
          ? and(
              eq(pointRewardUsage.used, false), // 利用済みでない
              or(
                isNull(pointRewards.validUntil), // クーポンの利用期限がない
                gte(
                  pointRewards.validUntil,
                  DateTime.now().startOf("day").toJSDate(),
                ), // クーポンの利用期限が期間内
              ),
            )
          : undefined,

        // キーワード検索
        filter?.search
          ? or(
              // 検索対象：商品名
              like(pointRewards.name, `%${filter.search}%`),
              // 検索対象：対象加盟店名
              like(merchants.name, `%${filter.search}%`),
              // 検索対象：発行元
              like(merchantStores.name, `%${filter.search}%`), // 店舗名
              and(
                isNull(pointRewards.merchantStoreId), // 対照店舗の指定がない場合
                isNull(pointRewards.createdByMerchantId), // 加盟店作成ではない場合
                like(providerDivisions.name, `%${filter.search}%`), // 部門名
              ),
              // 検索文字列に自治体名が含まれているかチェック（部分一致）
              filter.search.includes(siteConfig.provider.name) ||
                siteConfig.provider.name.includes(filter.search)
                ? and(
                    isNull(pointRewards.merchantStoreId), // 対照店舗の指定がない場合
                    isNull(pointRewards.createdByMerchantId), // 加盟店作成ではない場合
                    like(
                      providerDivisions.name,
                      `%${
                        filter.search
                          .replace(siteConfig.provider.name, "") // 自治体名を削除
                          .trim() // 前後のスペースを除去
                      }%`,
                    ), // 部門名
                  )
                : undefined,
            )
          : undefined,
      ),
    )
    .orderBy(...getOrderBy(filter.sort));
}

// 戻り値の型
export type ListPaymentsWithPointRewardType = Awaited<
  ReturnType<typeof listPaymentsWithPointReward>
>;
