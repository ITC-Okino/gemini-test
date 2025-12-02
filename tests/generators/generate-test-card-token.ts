import { randNumber } from "@ngneat/falso";

/**
 * テスト用の24桁のカードトークンを生成する。
 */
export function generateTestCardToken() {
  const digits = 24; // 必要な桁数
  return BigInt(
    randNumber({
      min: 10 ** (digits - 1),
      max: 10 ** digits - 1,
    }),
  ).toString();
}
