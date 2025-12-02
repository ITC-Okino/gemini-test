import type { merchantStoreGenreOptions } from "@/core/lib/options/merchant-store-genre-options";
import { ActiveStatusEnum, db, merchantStores, merchants } from "@/db";
import { and, eq, isNotNull, sql } from "drizzle-orm";
import { unstable_cache } from "next/cache";

async function fetchStores() {
  // 決済履歴の取得クエリを構築
  return db
    .select({
      id: merchantStores.id,
      name: merchantStores.name,
      genre: merchantStores.genre,
      latitude: sql<number>`${merchantStores.latitude}`,
      longitude: sql<number>`${merchantStores.longitude}`,
    })
    .from(merchantStores)
    .innerJoin(merchants, eq(merchants.id, merchantStores.merchantId))
    .where(
      and(
        eq(merchants.status, ActiveStatusEnum.ACTIVE),
        eq(merchantStores.published, true),
        eq(merchantStores.status, ActiveStatusEnum.ACTIVE),
        isNotNull(merchantStores.latitude),
        isNotNull(merchantStores.longitude),
      ),
    );
}

/**
 * [概要]
 * 店舗ジャンルの種別
 */
export type MerchantStoreGenreFilterType =
  (typeof merchantStoreGenreOptions)[number]["id"];

export type ListStoresOptions = {
  filter?: {
    genres?: MerchantStoreGenreFilterType[];
    bounds?: {
      south: number;
      west: number;
      north: number;
      east: number;
    };
  };

  /** @default true */
  cache?: boolean;
};

/**
 * 店舗一覧を返す
 */
export async function listStores({
  filter = {},
  cache = true,
}: ListStoresOptions) {
  // 位置フィルターが指定されていない場合は空配列を返す
  if (!filter.bounds) return [];

  // キャッシュされた店舗データの取得
  const stores = cache
    ? await unstable_cache(fetchStores, undefined, {
        tags: ["all-merchant-stores-list"],
        revalidate: false,
      })()
    : await fetchStores();

  // フィルターにマッチする店舗を抽出
  const filteredStores = stores.filter((store) => {
    // ジャンルフィルターが指定されている場合のみチェック
    if (filter.genres?.length && !filter.genres.includes(store.genre)) {
      return false;
    }

    // 位置フィルターが指定されている場合のみチェック
    if (filter.bounds) {
      const { south, north, west, east } = filter.bounds;
      // 緯度・経度の範囲チェック
      if (
        store.latitude < south ||
        store.latitude > north ||
        store.longitude < west ||
        store.longitude > east
      ) {
        return false;
      }
    }

    return true;
  });

  return filteredStores;
}

// 戻り値の型
export type ListStoresType = Awaited<ReturnType<typeof listStores>>;
