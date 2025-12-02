import { isTestPaymentEndpoint } from "@/core/lib/utils/process";
import type {
  PaymentMethodType,
  PaymentTransactionVolumeType,
} from "@/db/enum";
import { deleteChargeHandler } from "@/tests/mocks/mirai-super-service/cards/[cardId]/charge/delete";
import type { DeleteChargeSchemaType } from "../../../model/cards";
import {
  type PaymentExecutionStoreAccountInput,
  type PaymentExecutionTerminalInput,
  createPaymentExecutionTerminalId,
  executePayment,
} from "../../../payment/executor";
import type { PaymentAPIType } from "../../../types";
import { paymentConnection } from "../../utils/connection";
import { getPaymentAPIHeader } from "../../utils/header";

export type ChargeCancelCardProps = (PaymentExecutionTerminalInput &
  PaymentExecutionStoreAccountInput) & {
  type: Extract<PaymentAPIType, "valuecard" | "toppan">;
  methodType: PaymentMethodType | null;
  cardNo: string;
  pinCode: string;
  volume: number;
  volumeType: PaymentTransactionVolumeType;
  tranNo: string; // 取り消し対象のトランザクションのtranNo
  referencePaymentId: string; // 取り消し対象の決済ID
  referenceTransactionId: string; // 取り消し対象のトランザクションID
};

/**
 * カードのチャージを取り消す
 */
export function ChargeCancelCard(props: ChargeCancelCardProps) {
  const {
    type,
    methodType,
    cardNo,
    pinCode,
    volume,
    volumeType,
    providerTerminalId,
    merchantId,
    merchantStoreId,
    merchantStoreTerminalId,
    userAccountId,
    referenceTransactionId,
    referencePaymentId,
    tranNo,
  } = props;

  const price = volume;
  const header = getPaymentAPIHeader(type);
  const termId = createPaymentExecutionTerminalId(props);

  // 決済を実行する
  return executePayment(
    {
      type: "CHARGE_CANCEL",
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
        executeType: volumeType === "VALUE" ? "VALUE_CANCEL" : "POINT_CANCEL",
        execute: (transaction) => {
          const url = `${paymentConnection.endpoint}/cards/${cardNo}/charge`;
          const request = {
            method: "DELETE",
            headers: header,
            body: JSON.stringify({
              pinCode,
              termId,
              transactionId: transaction.id,
              tranNoCancel: tranNo,
              volumeCancel: volume,
              chargeTypeCancel: volumeType,
              referenceTransactionId,
            } satisfies DeleteChargeSchemaType),
          };

          // テスト環境の場合はモックを返却
          if (isTestPaymentEndpoint()) {
            return deleteChargeHandler(new Request(url, request));
          }

          // 本番環境の場合は実際にAPIを呼び出す
          return fetch(url, request);
        },
      },
    ],
  );
}

/**
 * カードのチャージ取り消しの結果。
 */
export type ChargeCancelCardResponse = Awaited<
  ReturnType<typeof ChargeCancelCard>
>;
