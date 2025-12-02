/**
 * OPギフト（小田急ポイント交換）のサーバーサイド設定
 * このファイルはサーバーサイドでのみ使用されます
 */

/**
 * 小田急OPギフトコード登録用URLを生成
 * @see 要件詳細__OPギフトについて.md
 */
export function generateOdakyuOneOPGiftRegistrationUrl(
  giftCode: string,
): string {
  const baseUrl = process.env.ODAKYU_ONE_OP_GIFT_REGISTRATION_URL;
  if (!baseUrl) {
    throw new Error("ODAKYU_ONE_OP_GIFT_REGISTRATION_URL is not configured");
  }
  return `${baseUrl}?giftcode=${giftCode}&auto-use=true`;
}

/**
 * コード有効期限を計算
 * @param appliedAt - 交換申し込み日時
 * @param expirationDays - 有効期限（日数）デフォルトは30日
 */
export function calculateExpirationDate(
  appliedAt: Date,
  expirationDays = 30,
): Date {
  const expiresAt = new Date(appliedAt);
  expiresAt.setDate(expiresAt.getDate() + expirationDays);
  return expiresAt;
}
