import { ProcessStatusEnum, ProcessStatusOptions } from "@/db/enum";
import {
  type InferInput,
  nonOptional,
  nullable,
  number,
  object,
  optional,
  pick,
  picklist,
  required,
  string,
} from "valibot";
import {
  cardNoSchema,
  cardTokenSchema,
  orderNoSchema,
  paymentStatusSchema,
  paymentTransactionOperationTypeSchema,
  paymentTransactionVolumeSchema,
  paymentTransactionVolumeTypeSchema,
  reqNoSchema,
  transactionIdSchema,
} from "../../valibot/schemas/settlement";

/**
 * Service 側のトランザクションテーブルのスキーマ。
 *
 * @see {@link transactions | トランザクションテーブル}
 */
export const transactionSchema = object({
  /** ID */
  id: string(),
  /** 取引タイプ */
  type: paymentTransactionOperationTypeSchema,
  /** 処理ステータス */
  status: paymentStatusSchema,
  /** プロバイダーID */
  providerId: string(),
  /** 取引ID */
  transactionId: transactionIdSchema,
  /** 注文番号 */
  orderNo: orderNoSchema,
  /** 要求番号 */
  reqNo: reqNoSchema,
  /** 対象のカード番号 */
  cardNo: optional(cardNoSchema),
  /** 対象のカードトークン */
  cardToken: optional(cardTokenSchema),
  /** 利用量 */
  volume: optional(paymentTransactionVolumeSchema),
  /** 利用量の種別 */
  volumeType: optional(paymentTransactionVolumeTypeSchema),
  /** 利用した金額 */
  valueUsed: optional(number()),
  /** チャージした金額 */
  valueCharged: optional(number()),
  /** 取引後の金額残高 */
  valueBalance: optional(number()),
  /** インセンティブとして付与された金額 */
  valueIncentive: optional(number()),
  /** 利用したポイント */
  pointUsed: optional(number()),
  /** チャージしたポイント */
  pointCharged: optional(number()),
  /** 利用後のポイント残高 */
  pointBalance: optional(number()),
  /** 利用で追加されたポイント */
  pointIncentive: optional(number()),
  /** 外部システムで採番された取引番号 */
  tranNo: optional(string()),
  /** 外部システムで採番された取引番号2 */
  tranNo2: optional(string()),
  /** 外部システムから返却されたエラーコード */
  originalErrorCode: optional(string()),
  /** 外部システムから返却されたエラーメッセージ */
  originalErrorMessage: optional(string()),
  /** タイムアウト発生日時 */
  timeoutAt: optional(number()),
  /** 作成日時 */
  createdAt: string(),
  /** 更新日時 */
  updatedAt: string(),
});

/** トランザクションスキーマ */
export type TransactionSchema = InferInput<typeof transactionSchema>;

/** トランザクション開始スキーマ */
export const startTransactionSchema = object({
  status: picklist(ProcessStatusOptions),
  cardNo: nullable(nonOptional(transactionSchema.entries.cardNo)),
  cardToken: nullable(nonOptional(transactionSchema.entries.cardToken)),
  volume: nullable(nonOptional(transactionSchema.entries.volume)),
  volumeType: nullable(nonOptional(transactionSchema.entries.volumeType)),
  ...required(
    pick(transactionSchema, [
      "type",
      "providerId",
      "transactionId",
      "orderNo",
      "reqNo",
    ]),
  ).entries,
});

/** トランザクション開始スキーマ */
export type StartTransactionSchema = InferInput<typeof startTransactionSchema>;

/** トランザクションエラースキーマ */
export const transactionErrorSchema = object({
  status: picklist([ProcessStatusEnum.FAILED]),
  ...required(
    pick(transactionSchema, [
      // エラースキーマには必須項目を追加
      "originalErrorCode",
      "originalErrorMessage",
    ]),
  ).entries,
  timeoutAt: transactionSchema.entries.timeoutAt,
});

/** トランザクションエラースキーマ */
export type TransactionErrorSchema = InferInput<typeof transactionErrorSchema>;

/** ValueCard用のトランザクション更新スキーマ */
export const updateValueCardTransactionSchema = object({
  status: picklist([ProcessStatusEnum.SUCCESS]),
  ...required(
    pick(transactionSchema, [
      "valueUsed",
      "valueCharged",
      "valueBalance",
      "valueIncentive",
      "pointUsed",
      "pointCharged",
      "pointBalance",
      "pointIncentive",
      "tranNo",
      "tranNo2",
    ]),
  ).entries,
});

/** ValueCard用のトランザクション更新スキーマ */
export type UpdateValueCardTransactionSchema = InferInput<
  typeof updateValueCardTransactionSchema
>;

/** ValueGateway用のトランザクション更新スキーマ */
export const updateValueGatewayTransactionSchema = object({
  status: picklist([ProcessStatusEnum.SUCCESS]),
  ...required(
    pick(transactionSchema, [
      "valueUsed",
      "valueCharged",
      "valueBalance",
      "valueIncentive",
      "pointUsed",
      "pointCharged",
      "pointBalance",
      "pointIncentive",
      "tranNo",
    ]),
  ).entries,
});

/** ValueGateway用のトランザクション更新スキーマ */
export type UpdateValueGatewayTransactionSchema = InferInput<
  typeof updateValueGatewayTransactionSchema
>;
