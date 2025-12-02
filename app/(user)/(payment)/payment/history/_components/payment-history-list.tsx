import EmptyStateAlert from "@/app/_components/empty-state-alert";
import { Tag } from "@/core/components/ui/tag";
import { dateFormat } from "@/core/lib/date";
import { signedValueWithUnitDisplayFn } from "@/core/lib/display-fn";
import { getOptionName } from "@/core/lib/options/get-option-name";
import { paymentTypeLabels } from "@/core/lib/options/payment-options";
import type { PaymentType } from "@/db/enum";
import Link from "next/link";
import React from "react";
import type {
  FilterType,
  ListPaymentHistoriesType,
} from "../_service/list-payment-histories";

type Props = {
  result: ListPaymentHistoriesType;
  typeFilter: FilterType[] | undefined;
};

/**
 * 決済履歴一覧コンポーネント
 */
export default function PaymentHistoryList({ result, typeFilter }: Props) {
  // フィルターが空かどうか
  const isVoidFilter = !typeFilter || typeFilter.length === 0;

  // ポイントインセンティブの決済履歴を表示するか
  const isShowPointIncentive =
    !typeFilter || typeFilter.length === 0 || typeFilter.includes("POINT");

  /**
   * フィルター種別を連想配列に変換し、高速な検索を可能にする
   * - 例)['POINT', 'USE'] → { POINT: true, USE: true }
   */
  const typeFilterMap = typeFilter
    ? Object.fromEntries(typeFilter.map((key) => [key, true]))
    : ({} as { [key in FilterType]: boolean });

  // 通常取引を表示するか（ポイント関連の取引も含む）
  const isShowNormalTransaction = (payment: Payment) => {
    if (isVoidFilter) return true;

    /**
     * このフィルタリングロジックは _service/list-payment-histories.ts の getPaymentTypeCondition 関数と
     * 相関関係があります。片方を変更する場合は、もう片方への影響も確認してください。
     *
     * @see {@link ../_service/list-payment-histories.ts#getPaymentTypeCondition}
     */
    switch (payment.type) {
      case "POINT_EVENT":
      case "POINT_REWARD":
        return typeFilterMap.POINT;
      case "USE":
        return typeFilterMap.USE;
      case "CHARGE":
        return typeFilterMap.CHARGE;
      case "CHARGE_CANCEL":
        return typeFilterMap.CHARGE_CANCEL;
      case "USE_CANCEL":
      case "RETURN":
        return typeFilterMap.RETURN;
      default:
        return false;
    }
  };

  return (
    <>
      {result.length > 0 ? (
        <div className="space-y-2">
          {result.map((payment, index) => (
            <React.Fragment key={`${payment.id}-${index}`}>
              {/* 通常取引の表示 */}
              {isShowNormalTransaction(payment) && (
                <PaymentHistoryItem
                  payment={payment}
                  isPointIncentive={false}
                />
              )}

              {/* ポイントインセンティブの表示 */}
              {payment.pointIncentive && isShowPointIncentive ? (
                <PaymentHistoryItem payment={payment} isPointIncentive={true} />
              ) : null}
            </React.Fragment>
          ))}
        </div>
      ) : (
        <EmptyStateAlert title="取引履歴がありません" />
      )}
    </>
  );
}

/** 決済履歴取引情報 */
type Payment = ListPaymentHistoriesType[0];

/** 決済履歴取引情報の表示情報 */
interface PaymentDisplayInfo {
  label: string; // ラベル
  valuePrefix?: "+"; // 取引金額のプレフィックス
  value: number; // 取引金額
  balance: number | null; // 残高
  unit: string; // 単位
}

type GetHistoryDetailPathProps = {
  paymentType: PaymentType;
  paymentOrderId: string | null;
  isPointIncentive: boolean;
};

/** 決済履歴取引詳細遷移パス */
export function getHistoryDetailPath({
  paymentType,
  paymentOrderId,
  isPointIncentive,
}: GetHistoryDetailPathProps) {
  // paymentOrderId が存在しない場合は空文字を返却
  if (!paymentOrderId) {
    return "";
  }

  // ポイントインセンティブの場合はポイント決済履歴ページに遷移
  if (isPointIncentive) {
    return `/payment/history/point/${paymentOrderId}`;
  }

  // 決済履歴取引詳細遷移パスを返却
  switch (paymentType) {
    // 決済の場合
    case "USE":
      return `/payment/history/use/${paymentOrderId}`;

    // チャージの場合
    case "CHARGE":
      return `/payment/history/charge/${paymentOrderId}`;

    // 返金、支払い取消の場合
    case "USE_CANCEL":
    case "RETURN":
      return `/payment/history/return/${paymentOrderId}`;

    // チャージ取消の場合
    case "CHARGE_CANCEL":
      return `/payment/history/charge-cancel/${paymentOrderId}`;

    // その他はポイント決済履歴ページに遷移する
    default:
      return `/payment/history/point/${paymentOrderId}`;
  }
}

type GetPaymentDisplayInfoProps = {
  payment: Payment;
  // ポイントインセンティブの決済履歴であるか
  isPointIncentive: boolean;
};

/** 決済履歴取引情報の表示情報を取得 */
function getPaymentDisplayInfo({
  payment,
  isPointIncentive,
}: GetPaymentDisplayInfoProps): PaymentDisplayInfo {
  const balance = payment.valueBalance;

  // ポイントインセンティブの決済履歴の場合
  if (isPointIncentive) {
    return {
      label: payment.merchantStore?.name ?? " 店舗名 不明",
      valuePrefix: "+",
      value: payment.pointIncentive,
      balance: null,
      unit: "pt",
    };
  }

  switch (payment.type) {
    case "USE":
      return {
        label: payment.merchantStore?.name ?? " 店舗名 不明",
        value: payment.price,
        balance,
        unit: "円",
      };
    case "CHARGE":
      return {
        label: "現金チャージ",
        valuePrefix: "+",
        value: payment.price,
        balance,
        unit: "円",
      };

    case "CHARGE_CANCEL":
      return {
        label: "現金チャージ取消",
        value: payment.price,
        balance,
        unit: "円",
      };

    case "RETURN":
    case "USE_CANCEL":
      return {
        label: "返金",
        value: payment.price,
        balance,
        unit: "円",
      };

    case "POINT_EVENT":
      return {
        label: payment.pointEvent?.name ?? "",
        valuePrefix: "+",
        value: payment.price,
        balance: null,
        unit: "pt",
      };

    case "POINT_REWARD":
      return {
        label: payment.pointReward?.name ?? "",
        value: payment.price,
        balance: null,
        unit: "pt",
      };
  }

  throw new Error("Invalid payment type");
}

type PaymentHistoryItemProps = {
  payment: Payment;
  // ポイントインセンティブの決済履歴であるか
  isPointIncentive?: boolean;
};

/**
 * 決済履歴取引情報コンポーネント
 */
function PaymentHistoryItem({
  payment,
  isPointIncentive = false,
}: PaymentHistoryItemProps) {
  const displayInfo = getPaymentDisplayInfo({ payment, isPointIncentive });
  const historyDetailPath = getHistoryDetailPath({
    paymentType: payment.type,
    paymentOrderId: payment.paymentOrderId,
    isPointIncentive,
  });

  const paymentTypeLabel = getOptionName({
    options: paymentTypeLabels,
    id: isPointIncentive ? "POINT_INCENTIVE" : payment.type,
  });

  return (
    <Link href={historyDetailPath} className="block" prefetch={false}>
      <div className="space-y-1 rounded-lg border p-4">
        {/* 決済方法の種別 */}
        <Tag
          variant={
            ["RETURN", "USE_CANCEL", "CHARGE_CANCEL"].includes(payment.type)
              ? "muted"
              : "secondary"
          }
          size="sm"
        >
          {paymentTypeLabel}
        </Tag>

        <div className="flex items-start justify-between gap-14">
          {/* 店舗名等のラベル */}
          <div className="font-bold">{displayInfo.label}</div>

          {/* 取引金額 */}
          <div className="flex-shrink-0 font-semibold">
            {displayInfo.valuePrefix ? displayInfo.valuePrefix : null}
            {displayInfo.value.toLocaleString()}
            <span className="ml-1 font-normal text-sm">{displayInfo.unit}</span>
          </div>
        </div>

        <div className="flex items-start justify-between">
          <div>
            {/* 取引日時 */}
            <div className="text-muted-foreground text-xs">
              {dateFormat(payment.tranAt, "yyyy年M月d日 HH時mm分")}
            </div>
          </div>
          {displayInfo.balance != null && (
            <div>
              {/* 残高 */}
              <div className="text-muted-foreground text-xs">
                残高{" "}
                {signedValueWithUnitDisplayFn(
                  displayInfo.balance,
                  displayInfo.unit,
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
