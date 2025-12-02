import { dateFormat } from "@/core/lib/date";
import { UnexpectedError } from "@/core/lib/exceptions";
import { addMonths, isAfter } from "date-fns";
import { ChevronRight, CircleAlert } from "lucide-react";
import Link from "next/link";
import { getReferencePayment } from "../../../_service/get-payment-by-reference";
import { ReturnButton } from "./return-button";

type Props = {
  storeId: string;
  payment: {
    id: string;
    tranAt: Date;
  };
};

/**
 * [概要]
 * 返金セクション
 *
 * [仕様]
 * - 決済から25ヶ月後まで返金可能
 * - 返金済みの場合は返金済み画面へのリンクを表示
 * - 返金期限切れの場合は現金での返金を案内
 * - 返金可能な場合は返金ボタンを表示
 *
 * @param props.storeId - 店舗ID
 * @param props.payment.id - 決済ID
 * @param props.payment.tranAt - 決済日時
 */
export async function ReturnSection({ storeId, payment }: Props) {
  // 返金可能期限（決済から25ヶ月後）を計算
  const expiresAt = addMonths(payment.tranAt, 25);
  // 返金期限切れかどうかを判定
  const isOverExpired = isAfter(new Date(), expiresAt);

  // 返金用決済情報を取得
  const referencePayment = await getReferencePayment({
    storeId,
    referencePaymentId: payment.id,
  });

  // 返金用決済情報が返金、利用取消以外の決済の場合はエラー
  if (
    referencePayment &&
    referencePayment.type !== "RETURN" &&
    referencePayment.type !== "USE_CANCEL"
  ) {
    throw new UnexpectedError(
      "Reference payment type must be RETURN or USE_CANCEL",
    );
  }

  // 返金済みの場合
  if (referencePayment && referencePayment.status === "SUCCESS") {
    return (
      <div className="flex flex-col items-center justify-center gap-2">
        <Link
          href={`/store/${storeId}/payment/history/return/${referencePayment.paymentOrderId}`}
          className="flex items-center justify-center gap-1 font-normal font-sans text-sm leading-5"
          prefetch={false}
        >
          <CircleAlert className="h-4 w-4" />
          返金済み
          <ChevronRight className="h-4 w-4" />
        </Link>

        <div className="mb-2 text-center font-sans text-xs leading-4">
          返金日：
          {dateFormat(referencePayment.tranAt, "yyyy年M月d日 HH時mm分ss秒")}
        </div>
      </div>
    );
  }

  // 返金期限切れの場合
  if (isOverExpired) {
    return (
      <div>
        <p className="text-center text-xs leading-4">
          返金可能期限を過ぎています
          <br />
          返金が必要な場合は、現金で返金してください
        </p>
      </div>
    );
  }

  // 返金可能な場合
  return (
    <div>
      <div className="mb-2 text-center font-sans text-xs leading-4">
        返金可能期限： {dateFormat(expiresAt, "yyyy年M月d日 HH時mm分")}
      </div>
      <ReturnButton paymentId={payment.id} storeId={storeId} />
    </div>
  );
}
