import { buttonVariants } from "@/core/components/ui/button";
import Link from "next/link";
import { PaymentDetailsCard } from "../../../_components/payment-details-card";
import type { GetPaymentReturnType } from "../../../_service/get-payment";

/**
 * [概要]
 * 決済結果を表示するコンポーネント
 */
export async function PaymentResultView({
  storeId,
  payment,
}: {
  storeId: string;
  payment: GetPaymentReturnType;
}) {
  // 成功時と失敗時でサブヘッディングを変更
  const subheading =
    payment.status === "SUCCESS"
      ? "チャージが完了しました"
      : "チャージに失敗しました";

  return (
    <div className="flex flex-grow flex-col gap-6 p-3">
      <PaymentDetailsCard payment={payment} subheading={subheading} />

      <div className="flex flex-col gap-6">
        {/** ホームへ戻るボタン */}
        <Link
          href={`/store/${storeId}`}
          className={buttonVariants({
            variant: "outline",
            size: "lg",
          })}
          prefetch={false}
        >
          ホームへ戻る
        </Link>
      </div>
    </div>
  );
}
