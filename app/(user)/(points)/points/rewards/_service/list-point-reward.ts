import { siteConfig } from "@/app/_config/site-config";
import { DateTime } from "@/core/lib/date";
import {
  ActiveStatusEnum,
  db,
  merchantStores,
  merchants,
  payments,
  pointRewardDonation,
  pointRewardShipments,
  pointRewardUsage,
  pointRewards,
  providerDivisions,
} from "@/db";
import { PaymentStatusEnum } from "@/db/enum";
import {
  and,
  asc,
  desc,
  eq,
  gte,
  isNull,
  like,
  lt,
  or,
  sql,
} from "drizzle-orm";

/**
 * [概要]
 * 交換可能なポイント特典一覧を返す
 */
export async function listPointReward(
  merchantId?: string,
  filter?: { search?: string; sort?: string },
) {
  // 並び替え条件を決定
  const getOrderBy = () => {
    switch (filter?.sort) {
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
        return [desc(pointRewards.createdAt)];
    }
  };

  // ポイント特典情報を取得
  return db
    .select({
      id: pointRewards.id,
      name: pointRewards.name,
      image: pointRewards.image,
      category: pointRewards.category,
      requiredPoint: pointRewards.requiredPoint,
      endAt: pointRewards.rewardEndAt,
      createdByMerchantId: pointRewards.createdByMerchantId,
      providerDivision: {
        name: providerDivisions.name,
      },
      merchant: {
        name: merchants.name,
      },
      store: {
        name: merchantStores.name,
      },
    })
    .from(pointRewards)
    .leftJoin(
      providerDivisions,
      eq(pointRewards.providerDivisionId, providerDivisions.id),
    )
    .leftJoin(merchants, eq(pointRewards.merchantId, merchants.id))
    .leftJoin(
      merchantStores,
      eq(pointRewards.merchantStoreId, merchantStores.id),
    )
    .where(
      and(
        eq(pointRewards.status, ActiveStatusEnum.ACTIVE),
        gte(pointRewards.rewardEndAt, DateTime.now().toJSDate()), // 交換期限が過ぎていない
        // 加盟店IDが指定されている場合のみフィルタリング
        merchantId ? eq(pointRewards.merchantId, merchantId) : undefined,
        // 検索キーワードが指定されている場合、商品名、加盟店名、または商品発行元で検索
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

                    siteConfig.provider.name.includes(filter.search)
                      ? undefined // 自治体名の場合は部門名の検索をしない
                      : like(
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

        or(
          // 上限数が設定されていない、または
          isNull(pointRewards.limitCount),
          // 上限数が設定されている場合、現在の交換数が上限数未満
          lt(
            db
              .select({
                count: sql<number>`
                  COALESCE(COUNT(${pointRewardUsage.id}), 0) +
                  COALESCE(SUM(${pointRewardDonation.count}), 0) +
                  COALESCE(SUM(${pointRewardShipments.count}), 0)
                `, // 交換数の合計
              })
              .from(payments)
              .leftJoin(
                pointRewardUsage,
                eq(pointRewardUsage.id, payments.pointRewardUsageId),
              )
              .leftJoin(
                pointRewardDonation,
                eq(pointRewardDonation.id, payments.pointRewardDonationId),
              )
              .leftJoin(
                pointRewardShipments,
                eq(pointRewardShipments.id, payments.pointRewardShipmentId),
              )
              .where(
                and(
                  eq(payments.pointRewardId, pointRewards.id),
                  eq(payments.status, PaymentStatusEnum.SUCCESS),
                ),
              ),
            pointRewards.limitCount,
          ),
        ),
      ),
    )
    .groupBy(pointRewards.id)
    .orderBy(...getOrderBy());
}

// 戻り値の型
export type ListPointRewardType = Awaited<ReturnType<typeof listPointReward>>;
