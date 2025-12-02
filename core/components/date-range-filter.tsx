"use client";

import { useSearchParamsRefresh } from "@/core/components/data-table/use-search-params-refresh";
import { DatePickerWithRange } from "@/core/components/date-picker-with-range";
import { Button } from "@/core/components/ui/button";
import { DateTime } from "@/core/lib/date";

type Props = {
  from?: Date;
  to?: Date;
};
/**
 * [概要]
 * クレカプラン請求書管理の年月フィルタリング
 *
 * [詳細]
 * - 対象月の切り替え
 */
export function DateRangeFilter({ from, to }: Props) {
  const { refreshWithSearchParam } = useSearchParamsRefresh();

  return (
    <div className="flex flex-1 items-center gap-2">
      {/* 年月フィルタリング */}
      <DatePickerWithRange
        from={from}
        to={to}
        onSelect={(changed) => {
          if (changed) {
            const changedFrom = changed.from ? changed.from.toISOString() : "";
            // from/toが同日を指している場合、toには入ってこないので、fromをそのまま使う
            const changedTo = changed.to
              ? changed.to.toISOString()
              : changedFrom;
            refreshWithSearchParam({
              appends: [
                {
                  name: "from",
                  values: [changedFrom],
                },
                {
                  name: "to",
                  values: [changedTo],
                },
              ],
              // 年月切り替えでページングはクリアする。
              deletes: ["page", "pageSize"],
            });
          } else {
            refreshWithSearchParam({
              deletes: ["from", "to"],
            });
          }
        }}
      />
      {/* 今月を選択するボタン */}
      <Button
        variant="outline"
        onClick={() => {
          const from = DateTime.now().startOf("month").toISO();
          const to = DateTime.now().endOf("month").toISO();
          refreshWithSearchParam({
            appends: [
              {
                name: "from",
                values: [from],
              },
              {
                name: "to",
                values: [to],
              },
            ],
            // 年月切り替えでページングはクリアする。
            deletes: ["page", "pageSize"],
          });
        }}
      >
        今月
      </Button>
    </div>
  );
}
