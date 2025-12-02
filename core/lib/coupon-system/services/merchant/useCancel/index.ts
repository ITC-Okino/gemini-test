import { isTestPaymentEndpoint } from "@/core/lib/utils/process";
import type { PaymentMethodType } from "@/db/enum";
import { deleteUseHandler } from "@/tests/mocks/mirai-super-service/merchants/use/delete";
import type { DeleteUseSchemaType } from "../../../model/merchants";
import {
  type PaymentExecutionCancelableInput,
  type PaymentExecutionStoreAccountInput,
  type PaymentExecutionTerminalInput,
  type PaymentExecutionValueInput,
  createPaymentExecutionTerminalId,
  createPaymentExecutionValues,
  executePayment,
} from "../../../payment/executor";
import type { PaymentAPIType } from "../../../types";
import { paymentConnection } from "../../utils/connection";
import { getPaymentAPIHeader } from "../../utils/header";

export type UseCancelMerchantProps = (PaymentExecutionTerminalInput &
  PaymentExecutionStoreAccountInput &
  PaymentExecutionValueInput &
  PaymentExecutionCancelableInput) & {
  type: Extract<PaymentAPIType, "valuegateway" | "toppan">;
  methodType: PaymentMethodType | null;
  paymentOrderId?: string; // 支払い注文ID
  referencePaymentId: string | undefined;
};

/**
 * 利用を取消する。
 */
export function useCancelMerchant(props: UseCancelMerchantProps) {
  const {
    type,
    methodType,
    providerTerminalId,
    merchantId,
    merchantStoreId,
    merchantStoreTerminalId,
    userAccountId,
    paymentOrderId,
    referencePaymentId,
  } = props;

  const header = getPaymentAPIHeader(type);
  const termId = createPaymentExecutionTerminalId(props);
  const { values, price } = createPaymentExecutionValues(props);

  // 利用を取消する
  return executePayment(
    {
      type: "USE_CANCEL",
      methodType,
      cardNo: null,
      cardToken: null, // 取消の場合、Service側で取引履歴からcardTokenの元のcardNoを取得
      price,
      providerTerminalId,
      merchantId,
      merchantStoreId,
      merchantStoreTerminalId,
      userAccountId,
      paymentOrderId,
      referencePaymentId,
    },
    values.map(({ volume, volumeType }) => ({
      executeType: volumeType === "VALUE" ? "VALUE_CANCEL" : "POINT_CANCEL",

      execute: (transaction) => {
        const url = `${paymentConnection.endpoint}/merchants/use`;
        const request = {
          method: "DELETE",
          headers: header,
          body: JSON.stringify({
            termId,
            transactionId: transaction.id,
            referenceTransactionId:
              volumeType === "VALUE"
                ? props.valueReferenceTransactionId || ""
                : props.pointReferenceTransactionId || "",
            targetReqNo:
              volumeType === "VALUE"
                ? props.valueTargetReqNo || ""
                : props.pointTargetReqNo || "",
            volumeCancel: volume,
            volumeTypeCancel: volumeType,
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
 * 取消した結果。
 */
export type UseCancelMerchantResponse = Awaited<
  ReturnType<typeof useCancelMerchant>
>;
