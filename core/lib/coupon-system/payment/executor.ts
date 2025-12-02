import { convertResponseDate } from "@/core/lib/date";
import type { paymentTransactions } from "@/db";
import type {
  PaymentTransactionType,
  PaymentTransactionVolumeType,
} from "@/db/enum";
import { nullable, number, object, optional, parse } from "valibot";
import type { InferInput } from "valibot";
import { logger } from "../../logger";
import { sendMonitoringError } from "../../mail/send-monitoring-error";
import { safeJSONStringify } from "../../utils/json";
import { cuidSchema } from "../../valibot/schemas/basic";
import {
  cardNoSchema,
  cardTokenSchema,
  paymentMethodTypeSchema,
  paymentTransactionTypeSchema,
  paymentTypeSchema,
  terminalIdSchema,
} from "../../valibot/schemas/settlement";
import type { TransactionResult } from "../model/response";
import { TransactionError, extractTransactionErrorResult } from "./error";
import { checkPaymentTransactionResult } from "./response";
import {
  endPayment,
  endPaymentTransaction,
  startPayment,
  startPaymentTransaction,
} from "./transaction";

/**
 * 決済を実行する処理の基本パラメーター。
 */
export const paymentExecutionInputSchema = object({
  type: paymentTypeSchema,
  methodType: nullable(paymentMethodTypeSchema),
  price: number(),
  cardNo: nullable(cardNoSchema),
  cardToken: nullable(cardTokenSchema),
  providerTerminalId: optional(terminalIdSchema),
  merchantId: optional(cuidSchema),
  merchantStoreId: optional(cuidSchema),
  merchantStoreTerminalId: optional(terminalIdSchema),
  userAccountId: optional(cuidSchema),
  providerMemberId: optional(cuidSchema),
  referencePaymentId: optional(cuidSchema),
  paymentOrderId: optional(cuidSchema),
  paymentOrderTokenId: optional(cuidSchema),
  pointEventId: optional(cuidSchema),
  pointEventLocationId: optional(cuidSchema),
  pointRewardId: optional(cuidSchema),
  pointRewardShipmentId: optional(cuidSchema),
  pointRewardUsageId: optional(cuidSchema),
  pointRewardDonationId: optional(cuidSchema),
  pointRewardOPGiftId: optional(cuidSchema),
});
export type PaymentExecutionInput = InferInput<
  typeof paymentExecutionInputSchema
>;

/**
 * 決済を実行する各処理の関数のパラメーター。
 */
export const paymentExecutionPropsSchema = object({
  ...paymentExecutionInputSchema.entries,
  type: paymentTransactionTypeSchema,
  paymentId: cuidSchema,
  referenceId: optional(cuidSchema),
});
export type PaymentExecutionProps = InferInput<
  typeof paymentExecutionPropsSchema
>;

/**
 * 決済を実行する各処理の拡張戻り値。
 */
export type PaymentExecutionExternalResult = {
  merchantCouponUsageId?: string | null;
  referencePaymentTransactionId?: string | null;
};

/**
 * 決済を実行する各処理の戻り値。
 */
export type PaymentExecutionResult =
  | Response
  | Partial<TransactionResult & PaymentExecutionExternalResult>
  | null
  // biome-ignore lint/suspicious/noConfusingVoidType: 戻り値の型であるため
  | void;

/**
 * 決済を実行する各処理のパラメーター。
 */
export type PaymentExecution = {
  /** 種別 */
  executeType: PaymentTransactionType;

  /** 決済処理を実行する関数 */
  execute: (
    transaction: NonNullable<ExecutePaymentTransactionResult>,
    props: PaymentExecutionProps,
  ) => Promise<PaymentExecutionResult>;

  /**
   * ロールバックの種別。
   *
   * @default
   *
   * ```ts
   * `${executeType}_CANCEL`
   * ```
   */
  rollbackType?: PaymentTransactionType;

  /** 決済処理を実行する関数を打ち消すための関数 */
  rollback?: (
    transaction: NonNullable<ExecutePaymentTransactionResult>,
    targetTransaction: NonNullableMap<ExecutePaymentTransactionResult>,
    props: PaymentExecutionProps,
  ) => Promise<Response>;
};
type NonNullableMap<T> = {
  [P in keyof NonNullable<T>]: NonNullable<NonNullable<T>[P]>;
};

/**
 * 決済を実行する処理のオプション。
 */
export type PaymentExecutionOptions = {
  /**
   * 決済を実行する処理のパラメーターを検証しないかどうか。
   *
   * @default false
   */
  skipValidateProps?: boolean;
};

/**
 * 決済を実行する。
 *
 * 決済が失敗した場合でも、本アプリの Payment テーブル、Payment Transaction テーブルに失敗としてログを残すため、
 * トランザクションでのロールバックは行わない。
 *
 * @param paymentId 決済ID
 * @returns 実行情報
 */
export async function executePayment(
  input: PaymentExecutionInput,
  executions: PaymentExecution[],
  options: PaymentExecutionOptions = {},
) {
  const safeInput = !options.skipValidateProps
    ? parse(paymentExecutionInputSchema, input)
    : input;

  // 決済を開始する
  const startedPayment = await startPayment({
    type: safeInput.type,
    methodType: safeInput.methodType,
    price: safeInput.price,
    providerTerminalId: safeInput.providerTerminalId,
    merchantId: safeInput.merchantId,
    merchantStoreId: safeInput.merchantStoreId,
    merchantStoreTerminalId: safeInput.merchantStoreTerminalId,
    userAccountId: safeInput.userAccountId,
    providerMemberId: safeInput.providerMemberId,
    paymentOrderId: safeInput.paymentOrderId,
    paymentOrderTokenId: safeInput.paymentOrderTokenId,
    referencePaymentId: safeInput.referencePaymentId,
    pointEventId: safeInput.pointEventId,
    pointEventLocationId: safeInput.pointEventLocationId,
    pointRewardId: safeInput.pointRewardId,
    pointRewardShipmentId: safeInput.pointRewardShipmentId,
    pointRewardUsageId: safeInput.pointRewardUsageId,
    pointRewardDonationId: safeInput.pointRewardDonationId,
    pointRewardOPGiftId: safeInput.pointRewardOPGiftId,
  });

  // 決済処理で使用する Props
  const props = { ...input, paymentId: startedPayment.id };

  /** Executions の長さと同じ分、空の配列を作成する */
  function createTransactionArray<Nullable extends boolean = false>() {
    return Array.from({ length: executions.length }, () => undefined) as (
      | (Nullable extends true
          ? ExecutePaymentTransactionResult
          : NonNullable<ExecutePaymentTransactionResult>)
      | undefined
    )[];
  }

  // 最後に成功したトランザクション
  let lastSuccessfulTransaction: ExecutePaymentTransactionResult | undefined;

  // 成功した決済処理
  const successTransactions = createTransactionArray();
  const errorTransactions = createTransactionArray<true>();
  for (let i = 0; i < executions.length; i++) {
    const execution = executions[i];

    // 決済処理をするための Props を作成する
    const executeProps = { ...props, type: execution.executeType };

    // 決済処理を実行する
    const transaction = await executePaymentTransaction(
      (transaction) => execution.execute(transaction, executeProps),
      executeProps,
      { skipValidateProps: true },
    );

    // 決済処理が失敗した場合は失敗トランザクションに追加し、ループを抜ける
    if (isFailedPaymentTransaction(transaction)) {
      // 失敗トランザクションに追加する
      errorTransactions[i] = transaction;
      break;
    }

    // 決済処理が成功した場合は成功トランザクションに追加する
    successTransactions[i] = transaction;
    lastSuccessfulTransaction = transaction;
  }

  // 失敗している処理が存在しないかどうか
  const isSuccess = !errorTransactions.some(isFailedPaymentTransaction);

  // タイムアウトしているトランザクションを取得する
  const latestTimeOutedTransaction = errorTransactions.find(
    isTimeoutPaymentTransaction,
  );

  // タイムアウトしているかどうか
  const hasTimeout = !!latestTimeOutedTransaction;

  // 成功した決済処理を末端から順にロールバックを実行する
  const successRollbackTransactions = createTransactionArray();
  const errorRollbackTransactions = createTransactionArray<true>();
  for (let i = successTransactions.length - 1; i >= 0; i--) {
    // 失敗している処理が存在しない場合はロールバックをスキップする
    if (isSuccess) break;

    // ロールバックがない場合はスキップする
    const execution = executions[i];
    const rollback = execution.rollback;
    if (!rollback) continue;

    // トランザクションの参照先が存在しない場合はスキップする
    const targetTransaction = successTransactions[i];
    if (!targetTransaction) continue;

    // ロールバックの Props を作成する
    const rollbackProps: PaymentExecutionProps = {
      ...props,
      type:
        execution.rollbackType ||
        (`${execution.executeType}_CANCEL` as PaymentTransactionType),
      referenceId: targetTransaction.id,
    };

    // ロールバック対象の型を更新（targetTransaction の型をチェックする仕組みが組み込めたら差し替える）
    const _targetTransaction =
      targetTransaction as NonNullableMap<ExecutePaymentTransactionResult>;

    // ロールバックを実行する
    const transaction = await executePaymentTransaction(
      (transaction) => rollback(transaction, _targetTransaction, rollbackProps),
      rollbackProps,
      { skipValidateProps: true },
    );

    // ロールバックが失敗した場合は失敗トランザクションに追加する（ただし、ループは抜けない）
    if (isFailedPaymentTransaction(transaction)) {
      // 失敗トランザクションに追加する
      errorRollbackTransactions[i] = transaction;
      continue;
    }

    // ロールバックが成功した場合は成功トランザクションに追加する
    successRollbackTransactions[i] = transaction;
    lastSuccessfulTransaction = transaction;
  }

  // 決済を終了する
  const endedPayment = await endPayment(startedPayment.id, {
    // 成功した場合は成功としてログを残す
    status: isSuccess ? "SUCCESS" : "FAILED",
    // タイムアウトしている場合はタイムアウトとしてログを残す
    timeoutAt: latestTimeOutedTransaction?.timeoutAt,
    // 最後の成功したトランザクションから残高情報を設定
    valueBalance: lastSuccessfulTransaction?.valueBalance,
    pointBalance: lastSuccessfulTransaction?.pointBalance,
  });

  return {
    isSuccess,
    hasTimeout,
    payment: endedPayment,
    successTransactions,
    errorTransactions,
    successRollbackTransactions,
    errorRollbackTransactions,
  };
}

/**
 * 決済を実行する処理の戻り値の型。
 */
export type ExecutePaymentResult = Awaited<ReturnType<typeof executePayment>>;

/**
 * 決済を実行する各処理を実行する。
 *
 * @param props 決済を実行する各処理のパラメーター
 * @param execution 決済を実行する各処理
 * @param options オプション
 * @returns 決済詳細
 */
export async function executePaymentTransaction(
  execution: (
    startedTransaction: typeof paymentTransactions.$inferSelect,
  ) => Promise<PaymentExecutionResult>,
  props: PaymentExecutionProps,
  options: { skipValidateProps?: boolean } = {},
) {
  let startedTransaction: Awaited<
    ReturnType<typeof startPaymentTransaction>
  > | null = null;

  try {
    const safeInput = !options.skipValidateProps
      ? parse(paymentExecutionPropsSchema, props)
      : props;

    // 決済詳細のテーブルを作成する
    startedTransaction = await startPaymentTransaction({
      type: safeInput.type,
      cardNo: safeInput.cardNo,
      cardToken: safeInput.cardToken,
      paymentId: safeInput.paymentId,
      providerTerminalId: safeInput.providerTerminalId,
      merchantId: safeInput.merchantId,
      merchantStoreId: safeInput.merchantStoreId,
      merchantStoreTerminalId: safeInput.merchantStoreTerminalId,
      userAccountId: safeInput.userAccountId,
      providerMemberId: safeInput.providerMemberId,
    });

    // 決済処理を実行する
    const response = await execution(startedTransaction);

    // 決済処理を待機しレスポンスを確認する
    const data = await checkPaymentTransactionResult(response);

    // 決済処理の結果を取得する
    const result = data.result;

    // 決済詳細のテーブルを更新する
    const transaction = await endPaymentTransaction(startedTransaction.id, {
      ...(result
        ? {
            operationType: result.type,
            status: result.status || "SUCCESS",
            cardNo: result.cardNo,
            cardToken: result.cardToken,
            orderNo: result.orderNo,
            reqNo: result.reqNo,
            volume: result.volume,
            volumeType: result.volumeType,
            valueUsed: result.valueUsed,
            valueCharged: result.valueCharged,
            valueBalance: result.valueBalance,
            valueIncentive: result.valueIncentive,
            pointUsed: result.pointUsed,
            pointCharged: result.pointCharged,
            pointBalance: result.pointBalance,
            pointIncentive: result.pointIncentive,
            tranNo: result.tranNo,
            tranNo2: result.tranNo2,
            originalErrorCode: result.originalErrorCode,
            originalErrorMessage: result.originalErrorMessage,
            timeoutAt: result.timeoutAt
              ? convertResponseDate(result.timeoutAt).toJSDate()
              : null,
            merchantCouponUsageId:
              "merchantCouponUsageId" in result
                ? result.merchantCouponUsageId
                : undefined,
            referencePaymentTransactionId:
              "referencePaymentTransactionId" in result
                ? result.referencePaymentTransactionId
                : undefined,
          }
        : { status: "SUCCESS" }),
      referencePaymentTransactionId: safeInput.referenceId,
    });

    return transaction;

    // ↓ 失敗時の処理
  } catch (error) {
    // 決済詳細のテーブルを更新し値を返却する
    const transaction = startedTransaction
      ? await endPaymentTransaction(
          startedTransaction.id,
          error instanceof TransactionError
            ? error.toResult()
            : extractTransactionErrorResult(error),
        ).catch(() => startedTransaction)
      : null;

    // エラーログのタイトル
    const errorTitle = "[決済処理に失敗しました]";

    // エラーログを出力する
    logger.error(errorTitle, { props, transaction }, error as Error);

    // モニタリングエラーを送信する
    await sendMonitoringError({
      title: errorTitle,
      description: safeJSONStringify(transaction),
    });

    // 決済詳細のテーブルを更新し値を返却する
    return transaction;
  }
}

/**
 * 決済を実行する各処理の戻り値。
 */
export type ExecutePaymentTransactionResult = Awaited<
  ReturnType<typeof executePaymentTransaction>
>;

/**
 * 決済を実行する各処理がエラーかどうか
 */
export function isFailedPaymentTransaction(
  transaction: ExecutePaymentTransactionResult | undefined,
): transaction is null | ExecutePaymentTransactionResult {
  // undefined の場合はエラーではない
  if (transaction === undefined) {
    return false;
  }

  // null の場合はエラー
  if (transaction === null) {
    return true;
  }

  // SUCCESS 以外は失敗とみなす
  return transaction.status !== "SUCCESS";
}

/**
 * 決済を実行する各処理がタイムアウトかどうか
 */
export function isTimeoutPaymentTransaction(
  transaction: ExecutePaymentTransactionResult | undefined,
) {
  return !!transaction && !!transaction.timeoutAt;
}

/**
 * 複数の値で決済を実行する際のヘルパーの型。
 */
export type PaymentExecutionValues = {
  volume: number;
  volumeType: PaymentTransactionVolumeType;
}[];

/**
 * 複数の値で決済を実行するヘルパー型。
 */
export type PaymentExecutionValueInput =
  | {
      value: number;
      point: number;
    }
  | {
      value: number;
      point?: undefined;
    }
  | {
      value?: undefined;
      point: number;
    };

/**
 * 複数の値で決済を実行する際のヘルパー。
 */
export function createPaymentExecutionValues({
  value,
  point,
}: Partial<PaymentExecutionValueInput>) {
  const values: PaymentExecutionValues = [];
  let price = 0;

  if (point) {
    values.push({ volume: point, volumeType: "POINT" });
    price += point;
  }

  if (value) {
    values.push({ volume: value, volumeType: "VALUE" });
    price += value;
  }

  if (!values.length) {
    throw new Error("決済金額が指定されていません。");
  }

  if (price === 0) {
    throw new Error("決済の合計金額が0です。");
  }

  return {
    price,
    values,
  };
}

/**
 * 複数の端末IDを受け取るヘルパー型。
 */
export type PaymentExecutionTerminalInput =
  | {
      providerTerminalId: string;
      merchantStoreTerminalId?: undefined;
    }
  | {
      providerTerminalId?: undefined;
      merchantStoreTerminalId: string;
    };

/**
 * 複数の端末IDを返却するヘルパー。
 */
export function createPaymentExecutionTerminalId({
  providerTerminalId,
  merchantStoreTerminalId,
}: { [Key in keyof PaymentExecutionTerminalInput]: string | undefined }) {
  if (providerTerminalId) {
    return providerTerminalId;
  }

  if (merchantStoreTerminalId) {
    return merchantStoreTerminalId;
  }

  throw new Error("端末IDが指定されていません。");
}

/**
 * 店舗+利用者がリクエストする際のヘルパー型。
 */
export type PaymentExecutionStoreAccountInput =
  | {
      merchantId?: undefined;
      merchantStoreId?: undefined;
      userAccountId?: string;
    }
  | {
      merchantId?: string;
      merchantStoreId?: undefined;
      userAccountId: string;
    }
  | {
      merchantId: string;
      merchantStoreId: string;
      userAccountId: string;
    };

/**
 * ポイントイベントの ID を受け取るヘルパー型。
 */
export type PaymentExecutionPointEventInput = {
  pointEventId?: string;
};

/**
 * ポイント交換商品の ID を受け取るヘルパー型。
 */
export type PaymentExecutionPointRewardInput = {
  merchantId?: string;
  pointRewardId?: string;
  pointRewardShipmentId?: string;
  pointRewardUsageId?: string;
  pointRewardDonationId?: string;
  pointRewardOPGiftId?: string;
};

/**
 * キャンセルに必要な transactionId と reqNo を受け取るヘルパー型。
 */
export type PaymentExecutionCancelableInput =
  | {
      valueReferenceTransactionId: string; // キャンセル対象の transactionId（残高利用）
      valueTargetReqNo: string; // キャンセル対象のトランザクションの reqNo（残高利用）
      pointReferenceTransactionId: string; // キャンセル対象の transactionId（ポイント利用）
      pointTargetReqNo: string; // キャンセル対象のトランザクションの reqNo（ポイント利用）
    }
  | {
      valueReferenceTransactionId?: string;
      valueTargetReqNo?: string;
      pointReferenceTransactionId: string;
      pointTargetReqNo: string;
    }
  | {
      valueReferenceTransactionId: string;
      valueTargetReqNo: string;
      pointReferenceTransactionId?: string;
      pointTargetReqNo?: string;
    };
