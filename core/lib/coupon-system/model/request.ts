import { intersect, literal, object, optional, pipe, string } from "valibot";
import { transactionIdSchema } from "../../valibot/schemas/settlement";

/** 共通ヘッダー */
export const commonHeaderSchema = object({
  // 認証
  authorization: string(),
  // コンテントタイプ
  "content-type": literal("application/json"),
  // クライアントバージョン
  "x-client-version": optional(string()),
});

/** バリューカード接続 */
export const valuecardConnectionSchema = object({
  // ヘッダーはlowercaseになる。
  "x-valuecard-access-key": optional(string()),
});

/** 凸版接続 */
export const toppanConnectionSchema = object({
  // ヘッダーはlowercaseになる。
  "x-toppan-access-key": optional(string()),
});

/** トークンシステム接続 */
export const valuegatewayTokenConnectionSchema = object({
  // ヘッダーはlowercaseになる。
  "x-token-system-auth-id": string(),
  "x-token-system-auth-key": string(),
});

/** バリューゲートウェイ接続 */
export const valuegatewayConnectionSchema = object({
  // ヘッダーはlowercaseになる。
  "x-value-gateway-auth-token": string(),
  "x-value-gateway-auth-key": string(),
});

/** バリューカード接続のヘッダー */
export const valuecardHeaderSchema = pipe(
  intersect(
    [valuecardConnectionSchema, commonHeaderSchema],
    "バリューカードの接続情報が不正です。",
  ),
);

/** バリューゲートウェイ接続のヘッダー */
export const valuegatewayHeaderSchema = pipe(
  intersect(
    [valuegatewayConnectionSchema, commonHeaderSchema],
    "バリューゲートウェイの接続情報が不正です。",
  ),
);

/** バリューゲーウェイのトークンシステム接続のヘッダー */
export const valuegatewayTokenHeaderSchema = pipe(
  intersect(
    [valuegatewayTokenConnectionSchema, commonHeaderSchema],
    "バリュートークンの接続情報が不正です。",
  ),
);

/** 凸版接続のヘッダー */
export const toppanHeaderSchema = pipe(
  intersect(
    [toppanConnectionSchema, commonHeaderSchema],
    "凸版の接続情報が不正です。",
  ),
);

/** トークン */
export const tokenSchema = object({
  token: string(),
});

/** 共通パラメータ */
export const transactionParamsSchema = object({
  transactionId: transactionIdSchema,
});
