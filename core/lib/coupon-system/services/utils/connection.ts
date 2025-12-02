import "@/core/lib/server-only";

import { logger } from "@/core/lib/logger";
import { type InferOutput, object, safeParse, string } from "valibot";
import { urlSchema } from "../../../valibot/schemas/url";

/**
 * バリューカード設定のスキーマ。
 */
export const paymentConnectionSchema = object({
  // エンドポイント
  endpoint: urlSchema,
  // アクセスキー
  accessKey: string(),
  // 自治体用の端末ID
  providerTerminalId: string(),
  // バリューカードのAPIキー
  valuecardAccessKey: string(),
  // バリューゲートウェイのAPIキー
  valuegatewayAuthKey: string(),
  // バリューゲートウェイのアクセストークン
  valuegatewayAuthToken: string(),
  // バリューカードのトークンシステムの認証ID
  valuegatewayTokenAuthId: string(),
  // バリューカードのトークンシステムの認証キー
  valuegatewayTokenAuthKey: string(),
});

/**
 * バリューカード設定の型。
 */
export type PaymentConnection = InferOutput<typeof paymentConnectionSchema>;

/**
 * バリューカード設定。
 */
export const paymentConnection = {
  endpoint: process.env.PAYMENT_API_ENDPOINT,
  accessKey: process.env.PAYMENT_API_ACCESS_KEY,
  providerTerminalId: process.env.PAYMENT_API_PROVIDER_TERMINAL_ID,
  valuecardAccessKey: process.env.VALUECARD_ACCESS_KEY,
  valuegatewayAuthKey: process.env.VALUEGATEWAY_AUTH_KEY,
  valuegatewayAuthToken: process.env.VALUEGATEWAY_AUTH_TOKEN,
  valuegatewayTokenAuthId: process.env.VALUEGATEWAY_TOKEN_AUTH_ID,
  valuegatewayTokenAuthKey: process.env.VALUEGATEWAY_TOKEN_AUTH_KEY,
} satisfies PaymentConnection;

// 型チェック（サーバー起動時に毎回チェック）
if (!process.env.GITHUB_ACTIONS) {
  const result = safeParse(paymentConnectionSchema, paymentConnection);
  if (!result.success) {
    logger.error("バリューカードの設定が不正です。", result);
    throw new Error(
      `バリューカードの設定が不正です: ${result.issues.map((e) => e.message).join(", ")}`,
    );
  }
}
