import { isTestPaymentEndpoint } from "@/core/lib/utils/process";
import type { PaymentMethodType } from "@/db/enum";
import { deleteUseHandler } from "@/tests/mocks/mirai-super-service/merchants/use/delete";
import { postUseHandler } from "@/tests/mocks/mirai-super-service/merchants/use/post";
import type {
  DeleteUseSchemaType,
  PostUseSchemaType,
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

export type UseMerchantProps = (PaymentExecutionTerminalInput &
  PaymentExecutionStoreAccountInput &
  PaymentExecutionValueInput) & {
  type: Extract<PaymentAPIType, "valuegateway" | "toppan">;
  methodType: PaymentMethodType | null;
  cardToken: string;
  paymentOrderId?: string;
  paymentOrderTokenId?: string;
};

/**
 * カードを使用する。
 */
export function useMerchant(props: UseMerchantProps) {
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
  const { price, values } = createPaymentExecutionValues(props);

  // 決済を実行する
  return executePayment(
    {
      type: "USE",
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
        const url = `${paymentConnection.endpoint}/merchants/use`;
        const request = {
          method: "POST",
          headers: header,
          body: JSON.stringify({
            termId,
            transactionId: transaction.id,
            volume,
            volumeType,
          } satisfies PostUseSchemaType),
        };

        // テスト環境の場合はモックを返却
        if (isTestPaymentEndpoint()) {
          return postUseHandler(new Request(url, request));
        }

        // 本番環境の場合は実際にAPIを呼び出す
        return fetch(url, request);
      },

      rollback: (transaction, targetTransition) => {
        const url = `${paymentConnection.endpoint}/merchants/use`;
        const request = {
          method: "DELETE",
          headers: header,
          body: JSON.stringify({
            termId,
            transactionId: transaction.id,
            targetReqNo: targetTransition.reqNo,
            volumeCancel: targetTransition.volume,
            volumeTypeCancel: targetTransition.volumeType,
            referenceTransactionId: targetTransition.id,
          } satisfies DeleteUseSchemaType),
        };

        // テスト環境の場合はモックを返却
        if (isTestPaymentEndpoint()) {
          return deleteUseHandler(new Request(url, request));
        }

        // 本番環境の場合は実際にAPIを呼び出す
        return fetch(url, request);
      },
    })),
  );
}

/**
 * カードを使用した結果。
 */
export type UseCardResponse = Awaited<ReturnType<typeof useMerchant>>;
