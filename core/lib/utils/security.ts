/**
 * 文字列の頭2桁と後ろ2桁を表示して、それ以外を"******"にする
 *
 * @param str
 * @returns
 */
export function maskString(str?: string | null) {
  if (!str) {
    return "";
  }
  return `${str.slice(0, 2)}******${str.slice(-2)}`;
}

/**
 * カード番号の頭6桁と後ろ4桁を表示して、それ以外を"******"にする
 *
 * @param str
 * @returns
 */
export function maskCardNo(str?: string | null) {
  if (!str) {
    return "";
  }
  return `${str.slice(0, 6)}******${str.slice(-4)}`;
}
