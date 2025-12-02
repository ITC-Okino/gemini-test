import { isTestPaymentEndpoint } from "@/core/lib/utils/process";
import { getTokenizationHandler } from "@/tests/mocks/mirai-super-service/merchants/cards/[cardNo]/tokenization/get";
import type { TokenizationSuccessResponse } from "../../../model/tokenization";
import { checkPaymentTransactionResponse } from "../../../payment/response";
import type { PaymentAPIType } from "../../../types";
import { paymentConnection } from "../../utils/connection";
import { getPaymentAPIHeader } from "../../utils/header";

export type TokenizationProps = {
  type: Extract<PaymentAPIType, "valuegateway-token" | "toppan">;
  cardNo: string;
  validTime?: number;
};

/**
 * カード番号をトークン化する。
 */
export async function tokenization(props: TokenizationProps) {
  const { type, cardNo, validTime } = props;

  // tokenization処理を実行する
  const url = new URL(
    `${paymentConnection.endpoint}/merchants/cards/${cardNo}/tokenization`,
  );

  // validTimeが指定されている場合のみクエリパラメータを追加
  if (validTime !== undefined) {
    url.searchParams.append("validTime", validTime.toString());
  }

  const request = {
    method: "GET",
    headers: getPaymentAPIHeader(type),
  };

  // 本番環境の場合は実際にAPIを呼び出し、テスト環境の場合はモックを返却する
  const response = isTestPaymentEndpoint()
    ? await getTokenizationHandler(new Request(url.toString(), request))
    : await fetch(url.toString(), request);

  // 決済のレスポンスをチェック
  const data =
    await checkPaymentTransactionResponse<TokenizationSuccessResponse>(
      response,
    );

  // 正常に取得できた場合は結果を返却
  return data;
}
