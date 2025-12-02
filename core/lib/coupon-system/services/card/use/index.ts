import { isTestPaymentEndpoint } from "@/core/lib/utils/process";
import type { PaymentMethodType } from "@/db/enum";
import { deleteUseHandler } from "@/tests/mocks/mirai-super-service/cards/[cardId]/use/delete";
import { postUseHandler } from "@/tests/mocks/mirai-super-service/cards/[cardId]/use/post";
import type {
  DeleteUseSchemaType,
  PostUseSchemaType,
} from "../../../model/cards";
import {
  type PaymentExecutionPointRewardInput,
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

export type UseCardProps = (PaymentExecutionTerminalInput &
  PaymentExecutionStoreAccountInput &
  PaymentExecutionValueInput &
  PaymentExecutionPointRewardInput) & {
  type: Extract<PaymentAPIType, "valuecard" | "toppan">;
  methodType: PaymentMethodType | null;
  isPointReward?: boolean;
  cardNo: string;
  pinCode: string;
  paymentOrderId?: string;
  paymentOrderTokenId?: string;
};

/**
 * カードを使用する。
 */
export function useCard(props: UseCardProps) {
  const {
    type,
    methodType,
    isPointReward,
    cardNo,
    pinCode,
    providerTerminalId,
    merchantId,
    merchantStoreId,
    merchantStoreTerminalId,
    userAccountId,
    paymentOrderId,
    paymentOrderTokenId,
    pointRewardId,
    pointRewardShipmentId,
    pointRewardUsageId,
    pointRewardDonationId,
    pointRewardOPGiftId,
  } = props;

  const header = getPaymentAPIHeader(type);
  const termId = createPaymentExecutionTerminalId(props);
  const { values, price } = createPaymentExecutionValues(props);

  // 決済を実行する
  return executePayment(
    {
      type: isPointReward ? "POINT_REWARD" : "USE",
      methodType,
      price,
      cardNo,
      cardToken: null,
      providerTerminalId,
      merchantId,
      merchantStoreId,
      merchantStoreTerminalId,
      userAccountId,
      paymentOrderId,
      paymentOrderTokenId,
      pointRewardId,
      pointRewardShipmentId,
      pointRewardUsageId,
      pointRewardDonationId,
      pointRewardOPGiftId,
    },
    values.map(({ volume, volumeType }) => ({
      executeType: volumeType,

      execute: (transaction) => {
        const url = `${paymentConnection.endpoint}/cards/${cardNo}/use`;
        const request = {
          method: "POST",
          headers: header,
          body: JSON.stringify({
            pinCode,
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
        const url = `${paymentConnection.endpoint}/cards/${cardNo}/use`;
        const request = {
          method: "DELETE",
          headers: header,
          body: JSON.stringify({
            termId,
            pinCode,
            transactionId: transaction.id,
            tranNoCancel: targetTransition.tranNo,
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
export type UseCardResponse = Awaited<ReturnType<typeof useCard>>;
