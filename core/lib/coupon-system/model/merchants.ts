import {
  type InferInput,
  check,
  cuid2,
  intersect,
  object,
  pipe,
  string,
} from "valibot";
import {
  paymentTransactionVolumeSchema,
  paymentTransactionVolumeTypeSchema,
  terminalIdSchema,
  transactionIdSchema,
} from "../../valibot/schemas/settlement";
import {
  commonHeaderSchema,
  toppanConnectionSchema,
  valuegatewayConnectionSchema,
} from "./request";

/** 加盟店　リクエストヘッダ */
export const merchantsRequestHeaderSchema = pipe(
  intersect([
    valuegatewayConnectionSchema,
    toppanConnectionSchema,
    commonHeaderSchema,
  ]),
  check(
    (value) =>
      Boolean(
        value["x-value-gateway-auth-key"] || value["x-toppan-access-key"],
      ),
    "バリューカードまたは凸版の接続情報を設定する必要があります。",
  ),
);
export type MerchantsRequestHeaderSchemaType = InferInput<
  typeof merchantsRequestHeaderSchema
>;

/** 加盟店パスパラメータ */
export const merchantsPathParamSchema = object({
  merchantId: pipe(string(), cuid2()),
});
export type MerchantsPathParamSchemaType = InferInput<
  typeof merchantsPathParamSchema
>;

/** 加盟店チャージ */
export const postChargeSchema = object({
  transactionId: transactionIdSchema,
  termId: terminalIdSchema,
  volume: paymentTransactionVolumeSchema,
  chargeType: paymentTransactionVolumeTypeSchema,
});
export type PostChargeSchemaType = InferInput<typeof postChargeSchema>;

/** 加盟店チャージ取り消し */
export const deleteChargeSchema = object({
  transactionId: transactionIdSchema,
  termId: terminalIdSchema,
  referenceTransactionId: transactionIdSchema,
  targetReqNo: string(),
  volumeCancel: paymentTransactionVolumeSchema,
  chargeTypeCancel: paymentTransactionVolumeTypeSchema,
});
export type DeleteChargeSchemaType = InferInput<typeof deleteChargeSchema>;

/** 加盟店利用 */
export const postUseSchema = object({
  transactionId: transactionIdSchema,
  termId: terminalIdSchema,
  volume: paymentTransactionVolumeSchema,
  volumeType: paymentTransactionVolumeTypeSchema,
});
export type PostUseSchemaType = InferInput<typeof postUseSchema>;

/** 加盟店利用取り消し */
export const deleteUseSchema = object({
  transactionId: transactionIdSchema,
  termId: terminalIdSchema,
  referenceTransactionId: transactionIdSchema,
  targetReqNo: string(),
  volumeCancel: paymentTransactionVolumeSchema,
  volumeTypeCancel: paymentTransactionVolumeTypeSchema,
});
export type DeleteUseSchemaType = InferInput<typeof deleteUseSchema>;

/** 加盟店返金 */
export const postReturnSchema = object({
  transactionId: transactionIdSchema,
  termId: terminalIdSchema,
  referenceTransactionId: transactionIdSchema,
  targetReqNo: string(),
  volume: paymentTransactionVolumeSchema,
});
export type PostReturnSchemaType = InferInput<typeof postReturnSchema>;
