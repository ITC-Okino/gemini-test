export const isProduction = process.env.APP_ENV === "production";

export const isDevelopment = process.env.APP_ENV === "development";

/**
 * Github Actionsで実行されているかどうか
 */
export const isCI = process.env.CI === "true";

/**
 * Vitestで実行中かどうか
 */
export const isTest =
  process.env.TEST === "true" || process.env.VITEST === "true";

/**
 * テスト用の決済エンドポイントかどうかを判定する
 */
export function isTestPaymentEndpoint() {
  return (
    isDevelopment &&
    process.env.PAYMENT_API_ENDPOINT ===
      "https://mriai-super-service.example.com"
  );
}

/**
 * 小田急オーネ認証が有効かどうか
 */
export const isOdakyuOneAuthEnabled = !!(
  process.env.ODAKYU_ONE_AUTH_ID &&
  process.env.ODAKYU_ONE_AUTH_SECRET &&
  process.env.ODAKYU_ONE_AUTH_ISSUER
);

/**
 * 小田急OPギフト機能が有効かどうか
 * 小田急ONE連携機能と登録URLの両方が設定されている必要がある
 */
export const isOdakyuOneOPGiftEnabled =
  isOdakyuOneAuthEnabled && !!process.env.ODAKYU_ONE_OP_GIFT_REGISTRATION_URL;
