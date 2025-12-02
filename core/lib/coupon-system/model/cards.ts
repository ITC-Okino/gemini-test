import {
  type InferInput,
  check,
  intersect,
  object,
  optional,
  pipe,
  string,
} from "valibot";
import {
  cardNoSchema,
  paymentTransactionVolumeSchema,
  paymentTransactionVolumeTypeSchema,
  pinCodeSchema,
  terminalIdSchema,
  transactionIdSchema,
} from "../../valibot/schemas/settlement";
import {
  commonHeaderSchema,
  toppanConnectionSchema,
  valuecardConnectionSchema,
} from "./request";

/** カード リクエストヘッダ */
export const cardsRequestHeaderSchema = pipe(
  intersect([
    valuecardConnectionSchema,
    toppanConnectionSchema,
    commonHeaderSchema,
  ]),
  check(
    (value) =>
      Boolean(value["x-valuecard-access-key"] || value["x-toppan-access-key"]),
    "バリューカードまたは凸版の接続情報を設定する必要があります。",
  ),
);
export type CardsRequestHeaderSchemaType = InferInput<
  typeof cardsRequestHeaderSchema
>;

/** カードパスパラメータ */
export const cardsPathParamSchema = object({
  cardNo: cardNoSchema,
});
export type CardsPathParamSchemaType = InferInput<typeof cardsPathParamSchema>;

/** カードクエリパラメータ */
export const cardsQuerySchema = object({
  termId: terminalIdSchema,
});
export type CardsQuerySchemaType = InferInput<typeof cardsQuerySchema>;

/** カードアクティベート */
export const postActivateSchema = object({
  transactionId: transactionIdSchema,
  pinCode: pinCodeSchema,
  termId: terminalIdSchema,
  volume: optional(paymentTransactionVolumeSchema),
  chargeType: optional(paymentTransactionVolumeTypeSchema),
});
export type PostActivateSchemaType = InferInput<typeof postActivateSchema>;

/** カード利用 */
export const postUseSchema = object({
  transactionId: transactionIdSchema,
  pinCode: pinCodeSchema,
  termId: terminalIdSchema,
  volume: paymentTransactionVolumeSchema,
  volumeType: paymentTransactionVolumeTypeSchema,
});
export type PostUseSchemaType = InferInput<typeof postUseSchema>;

/** カード利用取り消し */
export const deleteUseSchema = object({
  transactionId: transactionIdSchema,
  pinCode: pinCodeSchema,
  termId: terminalIdSchema,
  referenceTransactionId: transactionIdSchema,
  tranNoCancel: string(),
  volumeCancel: paymentTransactionVolumeSchema,
  volumeTypeCancel: paymentTransactionVolumeTypeSchema,
});
export type DeleteUseSchemaType = InferInput<typeof deleteUseSchema>;

/** カードチャージ */
export const postChargeSchema = object({
  transactionId: transactionIdSchema,
  pinCode: pinCodeSchema,
  termId: terminalIdSchema,
  volume: paymentTransactionVolumeSchema,
  chargeType: paymentTransactionVolumeTypeSchema,
});
export type PostChargeSchemaType = InferInput<typeof postChargeSchema>;

/** カードチャージ取り消し */
export const deleteChargeSchema = object({
  transactionId: transactionIdSchema,
  pinCode: pinCodeSchema,
  termId: terminalIdSchema,
  referenceTransactionId: transactionIdSchema,
  tranNoCancel: string(),
  volumeCancel: paymentTransactionVolumeSchema,
  chargeTypeCancel: paymentTransactionVolumeTypeSchema,
});
export type DeleteChargeSchemaType = InferInput<typeof deleteChargeSchema>;

/** カード情報取得 */
export const getBalanceSchema = object({
  termId: terminalIdSchema,
});
export type GetBalanceSchemaType = InferInput<typeof getBalanceSchema>;

/** 返品 */
export const postReturnSchema = object({
  transactionId: transactionIdSchema,
  pinCode: pinCodeSchema,
  termId: terminalIdSchema,
  referenceTransactionId: transactionIdSchema,
  tranNoCancel: string(),
  volumeCancel: paymentTransactionVolumeSchema,
  volumeTypeCancel: paymentTransactionVolumeTypeSchema,
});
export type PostReturnSchemaType = InferInput<typeof postReturnSchema>;
