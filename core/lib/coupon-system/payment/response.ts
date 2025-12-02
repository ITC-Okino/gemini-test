import type { TransactionResponse } from "../model/response";
import { TransactionError } from "./error";
import type { PaymentExecutionResult } from "./executor";

/**
 * 決済処理のレスポンスをフォーマットする。
 */
export async function checkPaymentTransactionResponse<
  Result extends { result?: unknown } = TransactionResponse,
>(response: Response) {
  // レスポンスの data が予期せぬ値である場合
  const data: Result = await response.json().catch(() => null);

  // レスポンスが正常ではない場合
  if (!response.ok || response.status === 500) {
    throw TransactionError.fromError(response);
  }

  // レスポンスの data が予期せぬ値である場合
  if (!data || typeof data !== "object") {
    throw TransactionError.fromError(data);
  }

  // レスポンスの result が予期せぬ値である場合
  const result = data.result;
  if (!result || typeof result !== "object") {
    throw TransactionError.fromError(result);
  }

  return data;
}

/**
 * 決済処理のレスポンスデータをチェックする。
 */
export async function checkPaymentTransactionResult(
  result: PaymentExecutionResult,
) {
  return result instanceof Response
    ? await checkPaymentTransactionResponse(result)
    : { result };
}
