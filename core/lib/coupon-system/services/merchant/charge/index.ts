import { isTestPaymentEndpoint } from "@/core/lib/utils/process";
import type { PaymentMethodType } from "@/db/enum";
import { deleteChargeHandler } from "@/tests/mocks/mirai-super-service/merchants/charge/delete";
import { postChargeHandler } from "@/tests/mocks/mirai-super-service/merchants/charge/post";
import type {
  DeleteChargeSchemaType,
  PostChargeSchemaType,
} from "../../../model/merchants";
import {
  type PaymentExecutionStoreAccountInput,
  type PaymentExecutionTerminalInput,
  type PaymentExecutionValueInput,
  createPaymentExecutionTerminalId,
  createPaymentExecutionValues,
  executePayment,
} from "../../../payment/executor";
import type { PaymentAPIType } from "../../../types";
import { paymentConnection } from "../../utils/connection";
import { getPaymentAPIHeaderWithToken } from "../../utils/header";

export type ChargeMerchantProps = (PaymentExecutionTerminalInput &
  PaymentExecutionStoreAccountInput &
  PaymentExecutionValueInput) & {
  type: Extract<PaymentAPIType, "valuegateway" | "toppan">;
  methodType: PaymentMethodType | null;
  cardToken: string;
  paymentOrderId?: string;
  paymentOrderTokenId?: string;
};

/**
 * 加盟店にチャージを行う。
 */
export function chargeMerchant(props: ChargeMerchantProps) {
  const {
    type,
    methodType,
    cardToken,
    paymentOrderId,
    paymentOrderTokenId,
    providerTerminalId,
    merchantId,
    merchantStoreId,
    merchantStoreTerminalId,
    userAccountId,
  } = props;

  const header = getPaymentAPIHeaderWithToken(type, cardToken);
  const termId = createPaymentExecutionTerminalId(props);
  const { values, price } = createPaymentExecutionValues(props);

  // 決済を実行する
  return executePayment(
    {
      type: "CHARGE",
      methodType,
      cardNo: null,
      cardToken,
      price,
      paymentOrderId,
      paymentOrderTokenId,
      providerTerminalId,
      merchantId,
      merchantStoreId,
      merchantStoreTerminalId,
      userAccountId,
    },
    values.map(({ volume, volumeType }) => ({
      executeType: volumeType,

      execute: (transaction) => {
        const url = `${paymentConnection.endpoint}/merchants/charge`;
        const request = {
          method: "POST",
          headers: header,
          body: JSON.stringify({
            termId,
            transactionId: transaction.id,
            volume,
            chargeType: volumeType,
          } satisfies PostChargeSchemaType),
        };

        // テスト環境の場合はモックを返却
        if (isTestPaymentEndpoint()) {
          return postChargeHandler(new Request(url, request));
        }

        // 本番環境の場合は実際にAPIを呼び出す
        return fetch(url, request);
      },

      rollback: (transaction, targetTransition) => {
        const url = `${paymentConnection.endpoint}/merchants/charge`;
        const request = {
          method: "DELETE",
          headers: header,
          body: JSON.stringify({
            termId,
            transactionId: transaction.id,
            targetReqNo: targetTransition.reqNo,
            volumeCancel: targetTransition.volume,
            chargeTypeCancel: targetTransition.volumeType,
            referenceTransactionId: targetTransition.id,
          } satisfies DeleteChargeSchemaType),
        };

        // テスト環境の場合はモックを返却
        if (isTestPaymentEndpoint()) {
          return deleteChargeHandler(new Request(url, request));
        }

        // 本番環境の場合は実際にAPIを呼び出す
        return fetch(url, request);
      },
    })),
  );
}

/**
 * カードにチャージした結果。
 */
export type ChargeCardResponse = Awaited<ReturnType<typeof chargeMerchant>>;
