/**
 * 交換数が上限数を超えているかどうかをチェックする
 * @param currentCount 現在の交換数
 * @param count 交換しようとしている数
 * @param limitCount 交換上限数
 * @returns 上限を超えているかどうか
 */
export function checkExceedsLimit(
  currentCount: number,
  count: number,
  limitCount: number | null,
): boolean {
  return limitCount !== null && currentCount + count > limitCount;
}
