import { dateFormat } from "@/core/lib/date";
import { yenDisplayFn } from "@/core/lib/display-fn";
import { UnexpectedError } from "@/core/lib/exceptions";
import { getOptionName } from "@/core/lib/options/get-option-name";
import { storePaymentResultTypeLabels } from "@/core/lib/options/payment-options";
import type { PaymentType } from "@/db/enum";
import Link from "next/link";
import type { ListPaymentHistoriesType } from "../_service/list-payment-histories";

/** 決済履歴取引情報 */
type Payment = ListPaymentHistoriesType["payments"][0];

/** 決済履歴取引詳細遷移パス */
function getHistoryDetailPath(
  paymentType: PaymentType,
  paymentOrderId: string | null,
  storeId: string,
) {
  // paymentOrderId が存在しない場合は空文字を返却
  if (!paymentOrderId) {
    return "";
  }

  // 決済履歴取引詳細遷移パスを返却
  switch (paymentType) {
    // 利用の場合
    case "USE":
      return `/store/${storeId}/payment/history/use/${paymentOrderId}`;

    // チャージの場合
    case "CHARGE":
      return `/store/${storeId}/payment/history/charge/${paymentOrderId}`;

    // 返金の場合
    case "RETURN":
      return `/store/${storeId}/payment/history/return/${paymentOrderId}`;

    // 利用取消の場合
    case "USE_CANCEL":
      return `/store/${storeId}/payment/history/return/${paymentOrderId}`;

    // チャージ取消の場合
    case "CHARGE_CANCEL":
      return `/store/${storeId}/payment/history/charge-cancel/${paymentOrderId}`;

    // 提示型クーポンの場合
    case "MERCHANT_COUPON_USE":
      return `/store/${storeId}/payment/history/coupon/${paymentOrderId}`;
  }

  // その他は空文字を返却
  return "";
}

type Props = {
  payment: Payment;
  storeId: string;
};

/**
 * 取引履歴アイテム コンポーネント
 */
export default function PaymentHistoryItem({ payment, storeId }: Props) {
  const historyDetailPath = getHistoryDetailPath(
    payment.type,
    payment.paymentOrderId,
    storeId,
  );

  // 決済方法の種別のラベルを取得
  const paymentResultTypeLabel = getOptionName({
    options: storePaymentResultTypeLabels,
    id: payment.type === "USE_CANCEL" ? "RETURN" : payment.type,
  });
  if (!paymentResultTypeLabel) {
    throw new UnexpectedError("payment result type label is not found");
  }

  return (
    <Link href={historyDetailPath} className="block" prefetch={false}>
      <div className="color-foreground space-y-2 rounded-lg border bg-background p-4">
        {/* 取引日時 */}
        <div className="font-medium text-foreground text-sm">
          {dateFormat(payment.tranAt, "yyyy年M月d日 HH時mm分ss秒")}
        </div>
        <div className="flex items-center justify-between">
          {/* 決済方法の種別 */}
          <div className="inline-block rounded-full bg-secondary px-2.5 py-0.5 text-center font-semibold text-secondary-foreground text-xs">
            {paymentResultTypeLabel}
          </div>
          <div className="text-right">
            {/* 取引金額 */}
            <div className="font-semibold text-foreground text-lg">
              {yenDisplayFn(payment.price)}
              <span className="ml-1 font-normal text-sm">円</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
