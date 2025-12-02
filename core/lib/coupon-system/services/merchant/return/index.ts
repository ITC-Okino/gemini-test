import { isTestPaymentEndpoint } from "@/core/lib/utils/process";
import type { PaymentMethodType } from "@/db/enum";
import { postReturnHandler } from "@/tests/mocks/mirai-super-service/merchants/return/post";
import type { PostReturnSchemaType } from "../../../model/merchants";
import {
  type PaymentExecutionStoreAccountInput,
  type PaymentExecutionTerminalInput,
  createPaymentExecutionTerminalId,
  executePayment,
} from "../../../payment/executor";
import type { PaymentAPIType } from "../../../types";
import { paymentConnection } from "../../utils/connection";
import { getPaymentAPIHeader } from "../../utils/header";

export type ReturnMerchantProps = (PaymentExecutionTerminalInput &
  PaymentExecutionStoreAccountInput) & {
  volume: number;
  volumeType: "VALUE"; // 返品はVALUEのみ
  type: Extract<PaymentAPIType, "valuegateway" | "toppan">;
  methodType: PaymentMethodType | null;
  paymentOrderId?: string; // 支払い注文ID
  referencePaymentId: string; // 返品対象のPayment ID
  referenceTransactionId: string; // 返品対象のトランザクションID
  targetReqNo: string; // 返品対象のトランザクションのreqNo
};

/**
 * 返金（カードを使用取り消し）する。
 */
export function returnMerchant(props: ReturnMerchantProps) {
  const {
    type,
    methodType,
    paymentOrderId,
    providerTerminalId,
    merchantId,
    merchantStoreId,
    merchantStoreTerminalId,
    userAccountId,
    referencePaymentId,
  } = props;

  const header = getPaymentAPIHeader(type);
  const termId = createPaymentExecutionTerminalId(props);

  // �済を実行する
  return executePayment(
    {
      type: "RETURN",
      methodType,
      cardNo: null,
      cardToken: null, // 返金の場合、Service側で取引履歴からcardTokenの元のcardNoを取得
      paymentOrderId,
      providerTerminalId,
      merchantId,
      merchantStoreId,
      merchantStoreTerminalId,
      userAccountId,
      referencePaymentId,
      price: props.volume,
    },
    [
      {
        executeType: "VALUE_CANCEL",
        execute: (transaction) => {
          const url = `${paymentConnection.endpoint}/merchants/return`;
          const request = {
            method: "POST",
            headers: header,
            body: JSON.stringify({
              termId,
              transactionId: transaction.id,
              referenceTransactionId: props.referenceTransactionId,
              targetReqNo: props.targetReqNo,
              volume: props.volume,
            } satisfies PostReturnSchemaType),
          };

          // テスト環境の場合はモックを返却
          if (isTestPaymentEndpoint()) {
            return postReturnHandler(new Request(url, request));
          }

          // 本番環境の場合は実際にAPIを呼び出す
          return fetch(url, request);
        },
      },
    ],
  );
}

/**
 * 返金した結果。
 */
export type ReturnMerchantResponse = Awaited<ReturnType<typeof returnMerchant>>;
