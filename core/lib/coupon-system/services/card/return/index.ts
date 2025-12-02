import { isTestPaymentEndpoint } from "@/core/lib/utils/process";
import type { PaymentMethodType } from "@/db/enum";
import { postReturnHandler } from "@/tests/mocks/mirai-super-service/cards/[cardId]/return/post";
import type { PostReturnSchemaType } from "../../../model/cards";
import {
  type PaymentExecutionStoreAccountInput,
  type PaymentExecutionTerminalInput,
  createPaymentExecutionTerminalId,
  executePayment,
} from "../../../payment/executor";
import type { PaymentAPIType } from "../../../types";
import { paymentConnection } from "../../utils/connection";
import { getPaymentAPIHeader } from "../../utils/header";

export type ReturnCardProps = (PaymentExecutionTerminalInput &
  PaymentExecutionStoreAccountInput) & {
  type: Extract<PaymentAPIType, "valuecard" | "toppan">;
  methodType: PaymentMethodType | null;
  cardNo: string;
  pinCode: string;
  volume: number;
  volumeType: "VALUE"; // 返品はVALUEのみ
  referencePaymentId: string; // 返品対象のPayment ID
  referenceTransactionId: string; // 返品対象のトランザクションID
  tranNo: string; // 返品対象のトランザクションのtranNo
};

/**
 * カードを使用取り消しする。
 */
export function returnCard(props: ReturnCardProps) {
  const {
    type,
    methodType,
    tranNo,
    cardNo,
    pinCode,
    volume,
    volumeType,
    providerTerminalId,
    merchantId,
    merchantStoreId,
    merchantStoreTerminalId,
    userAccountId,
    referencePaymentId,
    referenceTransactionId,
  } = props;

  const price = volume;
  const header = getPaymentAPIHeader(type);
  const termId = createPaymentExecutionTerminalId(props);

  // 決済を実行する
  return executePayment(
    {
      type: "RETURN",
      methodType,
      price,
      cardNo,
      cardToken: null,
      providerTerminalId,
      merchantId,
      merchantStoreId,
      merchantStoreTerminalId,
      userAccountId,
      referencePaymentId,
    },
    [
      {
        executeType: "VALUE_CANCEL",
        execute: (transaction) => {
          const url = `${paymentConnection.endpoint}/cards/${cardNo}/return`;
          const request = {
            method: "POST",
            headers: header,
            body: JSON.stringify({
              pinCode,
              termId,
              transactionId: transaction.id,
              referenceTransactionId,
              tranNoCancel: tranNo,
              volumeCancel: volume,
              volumeTypeCancel: volumeType,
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
 * カードを使用した結果。
 */
export type ReturnCardResponse = Awaited<ReturnType<typeof returnCard>>;
