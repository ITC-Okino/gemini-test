import { db, merchantStores, merchants } from "@/db";
import { ActiveStatusEnum } from "@/db";
import { and, eq } from "drizzle-orm";

type GetStoreMetadataProps = {
  storeId: string;
};

/**
 * [概要]
 * 店舗のメタデータ情報のみを取得する
 *
 * [詳細]
 * - メタデータに必要な最小限の情報のみを取得
 */
export async function getStoreMetadata({ storeId }: GetStoreMetadataProps) {
  const [store] = await db
    .select({
      name: merchantStores.name,
      description: merchantStores.description,
    })
    .from(merchantStores)
    .leftJoin(merchants, eq(merchants.id, merchantStores.merchantId))
    .where(
      and(
        eq(merchantStores.id, storeId),
        eq(merchantStores.published, true),
        eq(merchantStores.status, ActiveStatusEnum.ACTIVE),
        eq(merchants.status, ActiveStatusEnum.ACTIVE),
      ),
    );

  if (!store) {
    throw new Error("店舗が見つかりません。");
  }

  return store;
}
