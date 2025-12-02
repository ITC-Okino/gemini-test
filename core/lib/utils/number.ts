/**
 * 数値のフォーマットを日本語ロケールに変換する
 * @param num
 * @returns
 */
export function toJaLocaleString(num: number) {
  return num.toLocaleString("ja-JP");
}

/**
 * 小数点以下切り捨てにする
 * @param num
 * @returns
 */
export function truncateNumber(num: number) {
  return Math.trunc(num);
}

/**
 * 0以下なら0に変換して、そうでなければ小数点以下切り捨てにする
 * @param num
 * @returns
 */
export function validateNumber(num: number) {
  return num > 0 ? truncateNumber(num) : 0;
}

/**
 * 数値を3桁ごとにカンマ区切りにする
 * @param num
 * @returns
 */
export function toCommaSeparated(num: number) {
  return num.toLocaleString("ja-JP");
}
