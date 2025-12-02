import { yenDisplayFn } from "@/core/lib/display-fn";
import { getOptionName } from "@/core/lib/options/get-option-name";
import { paymentHistoryStatusOptions } from "@/core/lib/options/status-options";
import { type PaymentType, PaymentTypeEnum } from "@/db/enum";
import { isNotNil } from "es-toolkit";

// 決済金額の明細表示
interface PaymentBreakdownProps {
  value: number;
  couponDiscount?: number;
  type: PaymentType;
}

function PaymentBreakdown({
  value,
  couponDiscount,
  type,
}: PaymentBreakdownProps) {
  const paymentAmount = couponDiscount ? value - couponDiscount : value;

  // 取引種別のラベルを取得
  const label = getOptionName({
    id: type,
    options: paymentHistoryStatusOptions,
  });

  return (
    <div className="flex flex-col">
      {type !== PaymentTypeEnum.MERCHANT_COUPON_USE && (
        <span>
          {label}： {yenDisplayFn(value)}
        </span>
      )}

      {isNotNil(couponDiscount) ? (
        <span>クーポン割引：-{yenDisplayFn(couponDiscount)}</span>
      ) : null}

      {type === PaymentTypeEnum.USE && (
        <span>決済金額： {yenDisplayFn(paymentAmount)}</span>
      )}
    </div>
  );
}

export default PaymentBreakdown;
