import { isTestPaymentEndpoint } from "@/core/lib/utils/process";
import { getBalanceHandler } from "@/tests/mocks/mirai-super-service/merchants/balance/get";
import { checkPaymentTransactionResponse } from "../../payment/response";
import type { PaymentAPIType } from "../../types";
import { paymentConnection } from "../utils/connection";
import { getPaymentAPIHeaderWithToken } from "../utils/header";

export type GetMerchantBalanceProps = {
  type: Extract<PaymentAPIType, "valuegateway" | "toppan">;
  cardToken: string;
};

/**
 * カードの残高を取得する。
 */
export async function getMerchantBalance(props: GetMerchantBalanceProps) {
  const { type, cardToken } = props;

  const searchParams = new URLSearchParams({
    termId: paymentConnection.providerTerminalId,
  });
  const url = `${paymentConnection.endpoint}/merchants/balance/?${searchParams.toString()}`;
  const request = {
    method: "GET",
    headers: getPaymentAPIHeaderWithToken(type, cardToken),
  };

  // テスト環境の場合はモックを返却
  let response: Response;
  if (isTestPaymentEndpoint()) {
    response = await getBalanceHandler(new Request(url, request));
  } else {
    // 本番環境の場合は実際にAPIを呼び出す
    response = await fetch(url, request);
  }

  // 決済のレスポンスをチェック
  const result = await checkPaymentTransactionResponse(response);

  // 正常に取得できた場合は結果を返却
  return result;
}

/**
 * カードの残高の取得結果。
 */
export type GetMerchantBalanceResponse = Awaited<
  ReturnType<typeof getMerchantBalance>
>;
