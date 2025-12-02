import SelectFilter from "@/core/components/select-filter";
import { DateTime } from "@/core/lib/date";
import { placeholders } from "@/core/lib/utils/placeholders";

type Props = {
  oldestPeriodFrom: string | null;
  selectedPeriod: {
    year?: number;
    month?: number;
  };
};

/**
 * 精算期間フィルター
 */
export default function SettlementPeriodFilter({
  oldestPeriodFrom,
  selectedPeriod,
}: Props) {
  // 現在の年
  const currentYear = DateTime.now().year;

  // oldestPeriodから年を取得（例：200303 → 2003）
  const oldestYear = oldestPeriodFrom
    ? DateTime.fromFormat(oldestPeriodFrom, "yyyyMMdd").year
    : DateTime.now().year;

  // 対象期間の年（oldestYearからcurrentYearまでの年を生成）
  const years = Array.from({ length: currentYear - oldestYear + 1 }, (_, i) => {
    const year = currentYear - i;
    return {
      id: String(year),
      name: `${year}年`,
    };
  });

  // 対象期間の月
  const months = Array.from(
    {
      length:
        selectedPeriod.year === DateTime.now().year || !selectedPeriod.year
          ? DateTime.now().month
          : 12,
    },
    (_, i) => {
      const monthNumber = i + 1;
      return {
        id: monthNumber < 10 ? `0${monthNumber}` : String(monthNumber),
        name: `${monthNumber}月`,
      };
    },
  );

  return (
    <div className="flex flex-col">
      <div className="flex flex-col sm:flex-row">
        <div className="flex flex-1 flex-col items-center gap-2 sm:flex-row">
          {/* 対象期間 */}
          <div className="">対象期間</div>
          <SelectFilter
            label="年"
            labelHidden={true}
            searchParamName="year"
            placeholder={placeholders.select}
            options={years}
            selected={
              selectedPeriod.year
                ? selectedPeriod.year.toString()
                : currentYear.toString()
            }
            allOptionHidden={true}
          />
          <SelectFilter
            label="月"
            labelHidden={true}
            searchParamName="month"
            placeholder={placeholders.select}
            options={months}
            selected={selectedPeriod.month?.toString()}
          />
        </div>
      </div>
    </div>
  );
}
