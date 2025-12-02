import type { UpdateValueGatewayTransactionSchema } from "./transaction";
import type {
  TransactionErrorSchema,
  UpdateValueCardTransactionSchema,
} from "./transaction";
import type { StartTransactionSchema, TransactionSchema } from "./transaction";

/**
 * 型をマージし、 `undefined` もしくは `optional property` を `null` に変換する。
 */
type ResponseMerge<T, U> = {
  [K in keyof T | keyof U]: K extends keyof U
    ? undefined extends U[K]
      ? Exclude<U[K], undefined> | null
      : U[K]
    : K extends keyof T
      ? undefined extends T[K]
        ? Exclude<T[K], undefined> | null
        : T[K]
      : never;
};

/** トランザクションスタート時の結果 */
export type TransactionStartResult = ResponseMerge<
  TransactionSchema,
  StartTransactionSchema
>;

/** トランザクション成功時の結果 */
export type TransactionSuccessResult = ResponseMerge<
  TransactionStartResult,
  UpdateValueCardTransactionSchema & UpdateValueGatewayTransactionSchema
>;

/** トランザクション失敗時の結果 */
export type TransactionErrorResult = ResponseMerge<
  TransactionStartResult,
  TransactionErrorSchema
>;

/** トランザクションのレスポンス */
export type TransactionResult =
  | TransactionSuccessResult
  | TransactionErrorResult;

/** トランザクション成功時のレスポンス */
export type TransactionSuccessResponse = {
  result: TransactionSuccessResult;
  expired?: {
    valueExpire: string;
    pointExpire: string;
  };
};

/** トランザクション失敗時のレスポンス */
export type TransactionErrorResponse = {
  result: TransactionErrorResult;
  expired?: undefined;
};

/** トランザクションの予期せぬエラー */
export type TransactionUnexpectedErrorResponse = {
  code: string;
  message: string;
};

/** トランザクションのレスポンス */
export type TransactionResponse =
  | TransactionSuccessResponse
  | TransactionErrorResponse;

/** 予期せぬエラーが発生する可能性があるトランザクションのレスポンス */
export type TransactionResponseWithUnexpectedError =
  | TransactionSuccessResponse
  | TransactionErrorResponse
  | TransactionUnexpectedErrorResponse;
