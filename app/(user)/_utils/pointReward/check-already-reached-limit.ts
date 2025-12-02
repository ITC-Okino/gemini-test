/**
 * 既に交換上限に達しているかどうかをチェックする
 * @param currentCount 現在の交換数
 * @param limitCount 交換上限数
 * @returns 既に上限に達しているかどうか
 */
export function checkAlreadyReachedLimit(
  currentCount: number,
  limitCount: number | null,
): boolean {
  return limitCount !== null && currentCount >= limitCount;
}
