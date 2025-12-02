import { DashboardShell } from "@/core/components/shell";
import { getCurrentUser } from "@/core/lib/auth/user/current";
import { toArray } from "@/core/lib/utils";
import Subheader from "../../../_components/subheader";
import StoreGenreFilter from "./_components/store-genre-filter";
import StoreList from "./_components/store-list";
import { StoresMapWrapper } from "./_components/stores-map-wrapper";
import {
  type MerchantStoreGenreFilterType,
  listStores,
} from "./_service/list-stores";

type Props = {
  searchParams: Promise<{
    genres?: MerchantStoreGenreFilterType[] | MerchantStoreGenreFilterType;
    south?: number;
    west?: number;
    north?: number;
    east?: number;
    position?: {
      latitude: number;
      longitude: number;
    };
  }>;
};

/**
 * [概要]
 * 使えるお店ページ
 *
 * [詳細]
 * 未ログインでのページアクセス可
 */
export default async function Page(props: Props) {
  const searchParams = await props.searchParams;
  const user = await getCurrentUser();

  // 店舗ジャンルフィルターの値を配列に変換
  const genres = toArray(searchParams.genres);

  // マップの表示範囲を取得
  const bounds =
    searchParams.south &&
    searchParams.west &&
    searchParams.north &&
    searchParams.east
      ? {
          south: Number(searchParams.south),
          west: Number(searchParams.west),
          north: Number(searchParams.north),
          east: Number(searchParams.east),
        }
      : undefined;

  // サーバーサイドでデータを取得
  const stores = await listStores({
    filter: {
      genres,
      bounds,
    },
  });

  return (
    <DashboardShell className="gap-2">
      {/* ヘッダー */}
      <Subheader
        title="使えるお店"
        cancelButton={user?.userAccount ? "/payment" : "/home"}
        className="relative z-10"
      >
        <div className="ml-auto pt-2 pb-0">
          <StoreGenreFilter genres={genres} />
        </div>
      </Subheader>

      <div className="relative z-0 h-[375px] w-full">
        <StoresMapWrapper result={stores} isFilterBounds={!!bounds} />
      </div>

      {/* お店一覧 */}
      <div className="px-4 py-1">
        <StoreList result={stores} />
      </div>
    </DashboardShell>
  );
}
