"use client";

import { DataTableFacetedFilter } from "@/core/components/data-table/data-table-faceted-filter";
import { useSearchParamsRefresh } from "@/core/components/data-table/use-search-params-refresh";
import type { FilterType } from "../_service/list-payment-histories";

// 決済種別フィルターの選択肢
const PAYMENT_TYPE_FILTERS_LABELS: Record<FilterType, string> = {
  USE: "支払い",
  CHARGE: "チャージ",
  POINT: "ポイント",
  RETURN: "返金",
  CHARGE_CANCEL: "チャージ取消",
};

type Props = {
  types: FilterType[] | undefined;
};

/**
 * 決済種別フィルターコンポーネント
 */
export default function PaymentTypeFilter({ types = [] }: Props) {
  const { isPending, refreshWithSearchParam } = useSearchParamsRefresh();

  // 決済種別フィルターの選択肢
  const options = Object.entries(PAYMENT_TYPE_FILTERS_LABELS).map(
    ([key, label]) => ({
      id: key,
      name: label,
    }),
  );

  // フィルター変更を反映
  const handleSelect = (values: string[]) => {
    // フィルターを更新
    if (!values || values.length === 0) {
      refreshWithSearchParam({
        deletes: ["types"],
      });
    } else {
      refreshWithSearchParam({
        appends: [
          {
            name: "types",
            values,
          },
        ],
      });
    }
  };

  return (
    <DataTableFacetedFilter
      column={types}
      title="フィルター"
      options={options}
      disabled={isPending}
      singleSelect={false}
      onChangeValue={handleSelect}
    />
  );
}
