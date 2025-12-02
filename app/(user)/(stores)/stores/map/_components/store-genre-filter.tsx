"use client";

import { DataTableFacetedFilter } from "@/core/components/data-table/data-table-faceted-filter";
import { useSearchParamsRefresh } from "@/core/components/data-table/use-search-params-refresh";
import { merchantStoreGenreOptions } from "@/core/lib/options/merchant-store-genre-options";
import type { MerchantStoreGenreFilterType } from "../_service/list-stores";

type Props = {
  genres: MerchantStoreGenreFilterType[] | undefined;
};

/**
 * 店舗ジャンルフィルターコンポーネント
 */
export default function StoreGenreFilter({ genres = [] }: Props) {
  const { isPending, refreshWithSearchParam } = useSearchParamsRefresh();

  // フィルターの選択肢
  const options = merchantStoreGenreOptions;

  // フィルター変更を反映
  const handleSelect = (values: string[]) => {
    // フィルターを更新
    if (!values || values.length === 0) {
      refreshWithSearchParam({
        deletes: ["genres"],
      });
    } else {
      refreshWithSearchParam({
        appends: [
          {
            name: "genres",
            values,
          },
        ],
      });
    }
  };

  return (
    <DataTableFacetedFilter
      column={genres}
      title="フィルター"
      options={options}
      disabled={isPending}
      singleSelect={false}
      onChangeValue={handleSelect}
    />
  );
}
