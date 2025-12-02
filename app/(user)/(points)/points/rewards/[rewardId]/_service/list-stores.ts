import { db, merchantStores } from "@/db";
import { ActiveStatusEnum } from "@/db/enum";
import { and, eq } from "drizzle-orm";

type GetStoresProps = {
  merchantId: string;
  limit?: number;
};

/**
 * [概要]
 * 加盟店に紐づく店舗の一覧を取得する
 */
export async function listStores({ merchantId, limit }: GetStoresProps) {
  // 店舗一覧を取得するクエリ
  const storeListQuery = db
    .select({
      id: merchantStores.id,
      name: merchantStores.name,
      genre: merchantStores.genre,
    })
    .from(merchantStores)
    .where(
      and(
        eq(merchantStores.merchantId, merchantId),
        eq(merchantStores.status, ActiveStatusEnum.ACTIVE),
        eq(merchantStores.published, true),
      ),
    );

  // 取得件数が指定されている場合はlimitを設定を追加
  if (limit) {
    storeListQuery.limit(limit);
  }

  return storeListQuery;
}

// 戻り値の型
export type ListStoresReturnType = Awaited<ReturnType<typeof listStores>>;
