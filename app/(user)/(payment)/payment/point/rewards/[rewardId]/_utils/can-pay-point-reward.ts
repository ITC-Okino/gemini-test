/**
 * ポイント交換商品の支払い可否を判定する
 */
export function canPayPointReward({
  pointBalance,
  requiredPoint,
  count,
}: {
  pointBalance: number;
  requiredPoint: number;
  count: number | undefined | null;
}) {
  return pointBalance >= requiredPoint * (count || 1);
}
