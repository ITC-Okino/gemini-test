import { isTestPaymentEndpoint } from "@/core/lib/utils/process";
import { getCardHandler } from "@/tests/mocks/mirai-super-service/cards/[cardId]/get";
import type { TransactionSuccessResponse } from "../../model/response";
import type { PaymentExecutionInput } from "../../payment/executor";
import { checkPaymentTransactionResponse } from "../../payment/response";
import type { PaymentAPIType } from "../../types";
import { paymentConnection } from "../utils/connection";
import { getPaymentAPIHeader } from "../utils/header";

export type GetCardBalanceProps = {
  type: Extract<PaymentAPIType, "valuecard" | "toppan">;
  cardNo: PaymentExecutionInput["cardNo"];
  pinCode: string;
};

/**
 * カードの残高を取得する。
 */
export async function getCardBalance({
  type,
  cardNo,
  pinCode,
}: GetCardBalanceProps) {
  const searchParams = new URLSearchParams({
    termId: paymentConnection.providerTerminalId,
    pinCode,
  });

  const url = `${paymentConnection.endpoint}/cards/${cardNo}?${searchParams.toString()}`;
  const request = {
    method: "GET",
    headers: getPaymentAPIHeader(type),
  };

  // 本番環境の場合は実際にAPIを呼び出し、テスト環境の場合はモックを返却する
  const response = isTestPaymentEndpoint()
    ? await getCardHandler(new Request(url, request))
    : await fetch(url, request);

  // 決済のレスポンスをチェック
  const data =
    await checkPaymentTransactionResponse<TransactionSuccessResponse>(response);

  // 正常に取得できた場合は結果を返却
  return data;
}

/**
 * カードの残高の取得結果。
 */
export type GetCardBalanceResponse = Awaited<ReturnType<typeof getCardBalance>>;
