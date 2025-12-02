import { dateFormat } from "@/core/lib/date";
import { DateTime } from "@/core/lib/date";
type Props = {
  // 精算期間
  period: {
    from: string | null; // 精算期間開始日（yyyyMMdd）
    to: string | null; // 精算期間終了日（yyyyMMdd）
  };
};

/**
 * [概要]
 * 精算期間表示コンポーネント
 */
export function PaymentSettlementPeriodDisplay({ period }: Props) {
  // 精算期間（YYYY年MM月）
  const settlementPeriod = period.from
    ? DateTime.fromFormat(period.from, "yyyyMMdd").toFormat("yyyy年MM月")
    : DateTime.now().minus({ month: 1 }).toFormat("yyyy年MM月");

  // 精算期間（YYYY年MM月dd日）
  const settlementPeriodFrom = period.from
    ? dateFormat(
        DateTime.fromFormat(period.from, "yyyyMMdd").toJSDate(),
        "yyyy年M月d日",
      )
    : null;

  // 精算期間（YYYY年MM月dd日）
  const settlementPeriodTo = period.to
    ? dateFormat(
        DateTime.fromFormat(period.to, "yyyyMMdd").toJSDate(),
        "yyyy年M月d日",
      )
    : null;

  return (
    <div className="flex items-center gap-2">
      <span className="font-semibold text-xl">{settlementPeriod}</span>

      {settlementPeriodFrom && settlementPeriodTo && (
        <span className="font-medium">
          対象期間：
          {settlementPeriodFrom} - {settlementPeriodTo}
        </span>
      )}
    </div>
  );
}
