/**
 * カードの金額をフォーマットする。
 */
export function formatCardVolume({
  volume,
  expiredAt,
}: {
  volume: number | null | undefined;
  expiredAt?: Date | string | null | undefined;
}) {
  if (!volume) return "0";

  // 有効期限が設定されている場合、有効期限を超えているときは 0 を返す
  if (expiredAt) {
    const expiredAtDate =
      typeof expiredAt === "string" ? new Date(expiredAt) : expiredAt;

    if (new Date() > expiredAtDate) {
      return "0";
    }
  }

  // 金額をフォーマットして返す
  return volume.toLocaleString();
}
