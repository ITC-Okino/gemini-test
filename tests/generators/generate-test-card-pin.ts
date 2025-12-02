import { randNumber } from "@ngneat/falso";

/**
 * 6桁のランダムなピンコードを生成する。
 */
export function generateTestCardPin() {
  const digits = 6; // 必要な桁数
  return randNumber({
    min: 10 ** (digits - 1),
    max: 10 ** digits - 1,
  }).toString();
}
