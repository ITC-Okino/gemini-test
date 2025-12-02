import { dateFormat } from "@/core/lib/date";
import { UnexpectedError } from "@/core/lib/exceptions";
import { addMonths, isAfter } from "date-fns";
import { ChevronRight, CircleAlert } from "lucide-react";
import Link from "next/link";
import { getReferencePayment } from "../../../_service/get-payment-by-reference";
import { ChargeCancelButton } from "./charge-cancel-button";

type Props = {
  storeId: string;
  payment: {
    id: string;
    tranAt: Date;
  };
};

/**
 * [概要]
 * チャージ取消セクション
 *
 * [仕様]
 * - チャージから25ヶ月後まで取消可能
 * - 取消済みの場合は取消済み画面へのリンクを表示
 * - 取消期限切れの場合は現金での返金を案内
 * - 取消可能な場合は取消ボタンを表示
 *
 * @param props.storeId - 店舗ID
 * @param props.payment.id - チャージID
 * @param props.payment.tranAt - チャージ日時
 */
export async function ChargeCancelSection({ storeId, payment }: Props) {
  // 取消可能期限（チャージから25ヶ月後）を計算
  const expiresAt = addMonths(payment.tranAt, 25);
  // 取消期限切れかどうかを判定
  const isOverExpired = isAfter(new Date(), expiresAt);

  // 取消用決済情報を取得
  const referencePayment = await getReferencePayment({
    storeId,
    referencePaymentId: payment.id,
  });

  // 取消用決済情報が取消以外の決済の場合はエラー
  if (referencePayment && referencePayment.type !== "CHARGE_CANCEL") {
    throw new UnexpectedError("Reference payment type must be CANCEL");
  }

  // 取消済みの場合
  if (referencePayment && referencePayment.status === "SUCCESS") {
    return (
      <div className="flex flex-col items-center justify-center gap-2">
        <Link
          href={`/store/${storeId}/payment/history/charge-cancel/${referencePayment.paymentOrderId}`}
          className="flex items-center justify-center gap-1 font-normal font-sans text-sm leading-5"
          prefetch={false}
        >
          <CircleAlert className="h-4 w-4" />
          取消済み
          <ChevronRight className="h-4 w-4" />
        </Link>

        <div className="mb-2 text-center font-sans text-xs leading-4">
          返金日：
          {dateFormat(referencePayment.tranAt, "yyyy年M月d日 HH時mm分")}
        </div>
      </div>
    );
  }

  // 取消期限切れの場合
  if (isOverExpired) {
    return (
      <div>
        <p className="text-center text-xs leading-4">
          取消可能期限を過ぎています
        </p>
      </div>
    );
  }

  // 取消可能な場合
  return (
    <div>
      <div className="mb-2 text-center font-sans text-xs leading-4">
        取消可能期限： {dateFormat(expiresAt, "yyyy年M月d日 HH時mm分")}
      </div>
      <ChargeCancelButton paymentId={payment.id} storeId={storeId} />
    </div>
  );
}
