/**
 * 決済金額をポイントと残高に分配する。\
 * 残高が不足している場合は null を返す。
 */
export function distributePaymentVolumes({
  volume,
  volumeBalance,
  pointBalance,
  shouldUsePoint,
}: {
  volume: number;
  volumeBalance: number;
  pointBalance: number;
  shouldUsePoint: boolean;
}) {
  // 残高が不足している場合は null を返す
  if (volumeBalance + pointBalance < volume) {
    return null;
  }

  // ポイントを使用しない場合は、全額を残高から使用する
  if (!shouldUsePoint) {
    return {
      point: 0,
      value: volume,
    };
  }

  // ポイントを使用する場合は、まずポイントから使用し、不足分を残高から使用する
  const remainingVolume = Math.max(0, volume - pointBalance);
  return {
    point: Math.min(pointBalance, volume),
    value: remainingVolume,
  };
}
