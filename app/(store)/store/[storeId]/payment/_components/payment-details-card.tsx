import { Card } from "@/core/components/ui/card";
import { Tag } from "@/core/components/ui/tag";
import { dateFormat } from "@/core/lib/date";
import { UnexpectedError } from "@/core/lib/exceptions";
import { cn } from "@/core/lib/utils";
import { PaymentTypeEnum } from "@/db/enum";
import { Redo2Icon } from "lucide-react";
import type { GetPaymentReturnType } from "../_service/get-payment";
import PaymentOrderCopyButton from "./payment-order-copy-button";

/**
 * 店舗取引履歴詳細カードの表示情報を取得する
 * @param payment 取引データ
 * @returns 表示情報
 */
function getDisplayInfo(payment: GetPaymentReturnType) {
  switch (payment.type) {
    case PaymentTypeEnum.USE:
      return {
        type: "売上",
        status: payment.status,
        price: payment.price,
        tranAt: payment.tranAt,
        breakdown: [
          {
            label: "売上",
            value: `${payment.price.toLocaleString()}円`,
          },
          {
            label: "決済金額",
            value: `${(payment.price).toLocaleString()}円`,
            className: "font-bold",
          },
        ],
        paymentOrderId: payment.paymentOrderId,
      };

    case PaymentTypeEnum.CHARGE:
      return {
        type: "チャージ",
        price: payment.price,
        tranAt: payment.tranAt,
        paymentOrderId: payment.paymentOrderId,
      };

    case PaymentTypeEnum.RETURN:
    case PaymentTypeEnum.USE_CANCEL:
      return {
        type: "返金",
        price: payment.price,
        tranAt: payment.tranAt,
        breakdown: [
          {
            label: "売上",
            value: `${payment.price.toLocaleString()}円`,
          },
          {
            label: "返金額",
            value: `${(payment.price).toLocaleString()}円`,
            className: "font-bold",
          },
        ],
        paymentOrderId: payment.paymentOrderId,
      };

    case PaymentTypeEnum.CHARGE_CANCEL:
      return {
        type: "チャージ取消",
        price: payment.price,
        tranAt: payment.tranAt,
        paymentOrderId: payment.paymentOrderId,
      };

    case PaymentTypeEnum.MERCHANT_COUPON_USE:
      return {
        type: "提示型クーポン",
        price: payment.merchantCouponUsage?.discountAmount ?? 0,
        tranAt: payment.tranAt,
        breakdown: [
          {
            label: "適用したクーポン",
            value: payment.merchantCoupon?.name ?? "-",
          },
        ],
        paymentOrderId: payment.paymentOrderId,
      };

    default:
      return null;
  }
}

type Props = {
  payment: GetPaymentReturnType;
  subheading?: string;
  isChangeTypeBadgeColor?: boolean;
  hiddenMerchantAndStore?: boolean;
};

/**
 * 店舗取引履歴詳細カード
 * @param payment 決済情報
 */
export async function PaymentDetailsCard({
  payment,
  subheading,
  isChangeTypeBadgeColor = true,
  hiddenMerchantAndStore = false,
}: Props) {
  // 利用履歴の表示情報を取得
  const displayInfo = getDisplayInfo(payment);
  if (!displayInfo) throw new UnexpectedError("displayInfo is null");

  const isSuccess = payment.status === "SUCCESS";

  return (
    <Card className="space-y-6 p-6">
      {/* 売上金額 */}
      <div className="flex flex-col items-center gap-4">
        {/* バッジ */}
        <div className="flex flex-col gap-2">
          <Tag
            variant="secondary"
            size="md"
            className={cn(
              "gap-1",
              isChangeTypeBadgeColor && {
                "bg-success text-success-foreground": isSuccess,
                "bg-destructive text-destructive-foreground": !isSuccess,
              },
            )}
          >
            {(payment.type === "RETURN" ||
              payment.type === "USE_CANCEL" ||
              payment.type === "CHARGE_CANCEL") && (
              <Redo2Icon className="h-4 w-4" />
            )}
            {displayInfo.type}
          </Tag>
        </div>

        {/* サブヘッダー */}
        {subheading && <p className="font-bold">{subheading}</p>}

        {/* 金額 */}
        <p className="font-semibold text-3xl leading-9">
          {displayInfo.price.toLocaleString()}
          <span className="ml-1 font-normal text-base">円</span>
        </p>

        {/* 決済日時 */}
        <time className="text-muted-foreground text-xs leading-4">
          {dateFormat(displayInfo.tranAt, "yyyy年M月d日 HH時mm分ss秒")}
        </time>
      </div>

      {/* 内訳 */}
      {displayInfo.breakdown && (
        <div className="flex flex-col gap-2 border-t pt-6">
          {displayInfo.breakdown.map(
            (breakdown) =>
              breakdown && (
                <div
                  key={breakdown.label}
                  className={`flex justify-between gap-2 text-card-foreground text-sm ${breakdown.className}`}
                >
                  <dt className="shrink-0">{breakdown.label}</dt>
                  <dd>{breakdown.value}</dd>
                </div>
              ),
          )}
        </div>
      )}

      {/* 決済情報詳細 */}
      <div className="flex flex-col gap-2 border-t pt-6 text-sm">
        {/* 取引番号 */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <dt className="flex-shrink-0">取引番号</dt>
          <dd className="flex items-center gap-1">
            {displayInfo.paymentOrderId}
            <PaymentOrderCopyButton text={displayInfo.paymentOrderId ?? ""} />
          </dd>
        </div>

        {!hiddenMerchantAndStore && (
          <>
            <div className="-mt-1 flex flex-wrap items-center justify-between gap-2">
              <dt className="flex-shrink-0">加盟店名</dt>
              <dd className="flex items-center gap-1">
                {payment.merchant.name}
              </dd>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <dt className="flex-shrink-0">店舗名</dt>
              <dd className="flex items-center gap-1">
                {payment.merchantStore.name}
              </dd>
            </div>
          </>
        )}
      </div>
    </Card>
  );
}
