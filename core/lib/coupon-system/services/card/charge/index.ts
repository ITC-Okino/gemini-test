import { isTestPaymentEndpoint } from "@/core/lib/utils/process";
import type { PaymentMethodType } from "@/db/enum";
import { deleteChargeHandler } from "@/tests/mocks/mirai-super-service/cards/[cardId]/charge/delete";
import { postChargeHandler } from "@/tests/mocks/mirai-super-service/cards/[cardId]/charge/post";
import type {
  DeleteChargeSchemaType,
  PostChargeSchemaType,
} from "../../../model/cards";
import {
  type PaymentExecutionPointEventInput,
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

export type ChargeCardProps = (PaymentExecutionTerminalInput &
  PaymentExecutionStoreAccountInput &
  PaymentExecutionValueInput &
  PaymentExecutionPointEventInput) & {
  type: Extract<PaymentAPIType, "valuecard" | "toppan">;
  methodType: PaymentMethodType | null;
  isPointEvent?: boolean;
  cardNo: string;
  pinCode: string;
  paymentOrderId?: string;
  paymentOrderTokenId?: string;
  pointEventLocationId?: string;
  providerMemberId?: string;
};

/**
 * カードにチャージを行う。
 */
export function chargeCard(props: ChargeCardProps) {
  const {
    type,
    methodType,
    isPointEvent,
    cardNo,
    pinCode,
    providerTerminalId,
    merchantId,
    merchantStoreId,
    merchantStoreTerminalId,
    userAccountId,
    paymentOrderId,
    paymentOrderTokenId,
    pointEventId,
    pointEventLocationId,
    providerMemberId,
  } = props;

  const header = getPaymentAPIHeader(type);
  const termId = createPaymentExecutionTerminalId(props);
  const { values, price } = createPaymentExecutionValues(props);

  // 決済を実行する
  return executePayment(
    {
      type: isPointEvent ? "POINT_EVENT" : "CHARGE",
      methodType,
      price,
      cardNo,
      cardToken: null,
      providerTerminalId,
      merchantId,
      merchantStoreId,
      merchantStoreTerminalId,
      userAccountId,
      providerMemberId,
      paymentOrderId,
      paymentOrderTokenId,
      pointEventId,
      pointEventLocationId,
    },
    values.map(({ volume, volumeType }) => ({
      executeType: volumeType,

      execute: (transaction) => {
        const url = `${paymentConnection.endpoint}/cards/${cardNo}/charge`;
        const request = {
          method: "POST",
          headers: header,
          body: JSON.stringify({
            pinCode,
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
        const url = `${paymentConnection.endpoint}/cards/${cardNo}/charge`;
        const request = {
          method: "DELETE",
          headers: header,
          body: JSON.stringify({
            pinCode,
            termId,
            transactionId: transaction.id,
            tranNoCancel: targetTransition.tranNo,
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
export type ChargeCardResponse = Awaited<ReturnType<typeof chargeCard>>;
