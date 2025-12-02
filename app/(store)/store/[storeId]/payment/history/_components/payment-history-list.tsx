"use client";

import EmptyStateAlert from "@/app/_components/empty-state-alert";
import type { ListPaymentHistoriesType } from "../_service/list-payment-histories";
import PaymentHistoryItem from "./payment-history-item";

type Props = {
  result: ListPaymentHistoriesType;
  storeId: string;
};

/**
 * 決済履歴一覧コンポーネント
 */
export default function PaymentHistoryList({ result, storeId }: Props) {
  return (
    <>
      {result.payments.length > 0 ? (
        result.payments.map((payment, index) => (
          <PaymentHistoryItem key={index} payment={payment} storeId={storeId} />
        ))
      ) : (
        <EmptyStateAlert title="取引履歴がありません" />
      )}
    </>
  );
}
