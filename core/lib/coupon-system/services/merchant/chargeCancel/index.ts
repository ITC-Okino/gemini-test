import { isTestPaymentEndpoint } from "@/core/lib/utils/process";
import type { PaymentMethodType } from "@/db/enum";
import type { PaymentTransactionVolumeType } from "@/db/enum";
import { deleteChargeHandler } from "@/tests/mocks/mirai-super-service/merchants/charge/delete";
import type { DeleteChargeSchemaType } from "../../../model/merchants";
import {
  type PaymentExecutionStoreAccountInput,
  type PaymentExecutionTerminalInput,
  createPaymentExecutionTerminalId,
  executePayment,
} from "../../../payment/executor";
import type { PaymentAPIType } from "../../../types";
import { paymentConnection } from "../../utils/connection";
import { getPaymentAPIHeader } from "../../utils/header";

export type ChargeCancelMerchantProps = (PaymentExecutionTerminalInput &
  PaymentExecutionStoreAccountInput) & {
  volume: number;
  volumeType: PaymentTransactionVolumeType;
  type: Extract<PaymentAPIType, "valuegateway" | "toppan">;
  methodType: PaymentMethodType | null;
  targetReqNo: string; // 取り消し対象のトランザクションのreqNo
  referencePaymentId: string; // 取り消し対象の決済ID
  referenceTransactionId: string; // 取り消し対象のトランザクションID
  paymentOrderId?: string; // 支払い注文ID
};

/**
 * 加盟店のチャージを取り消す
 */
export function chargeCancelMerchant(props: ChargeCancelMerchantProps) {
  const {
    type,
    methodType,
    providerTerminalId,
    merchantId,
    merchantStoreId,
    merchantStoreTerminalId,
    userAccountId,
    referenceTransactionId,
    referencePaymentId,
    paymentOrderId,
  } = props;

  const header = getPaymentAPIHeader(type);
  const termId = createPaymentExecutionTerminalId(props);

  // 決済を実行する
  return executePayment(
    {
      type: "CHARGE_CANCEL",
      methodType,
      cardNo: null,
      cardToken: null, // 取消の場合、Service側で取引履歴からcardTokenの元のcardNoを取得
      providerTerminalId,
      merchantId,
      merchantStoreId,
      merchantStoreTerminalId,
      userAccountId,
      referencePaymentId,
      price: props.volume,
      paymentOrderId,
    },
    [
      {
        executeType:
          props.volumeType === "VALUE" ? "VALUE_CANCEL" : "POINT_CANCEL",
        execute: (transaction) => {
          const url = `${paymentConnection.endpoint}/merchants/charge`;
          const request = {
            method: "DELETE",
            headers: header,
            body: JSON.stringify({
              termId,
              transactionId: transaction.id,
              targetReqNo: props.targetReqNo,
              volumeCancel: props.volume,
              chargeTypeCancel: props.volumeType,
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
  ReturnType<typeof chargeCancelMerchant>
>;
