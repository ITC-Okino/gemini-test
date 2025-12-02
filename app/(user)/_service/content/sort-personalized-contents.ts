import { convertCachedDate } from "@/core/lib/date";
import { DateTime } from "@/core/lib/date";
import { isNil } from "es-toolkit";

/**
 * パーソナライズされたコンテンツをソートするための関数。
 *
 * 1. 表示順序が小さいものを先頭にする
 *    - 表示順序が設定されていない場合は 2 へ移行
 *
 * 2. 実行日の日付が優先期間内の場合は優先期間内のものを先頭にする
 *    - 優先期間外や優先期間が設定されていない場合は 3 へ移行
 *
 * 3. conditionScore が高いものを優先する
 *    - conditionScore が存在しない場合は 4 へ移行
 *
 * 4. 表示開始日が設定されている場合は表示開始日が新しいものを先頭にする
 *    - 表示開始日が設定されていない場合はそのまま
 */
export function sortPersonalizedContents<
  T extends {
    conditionScore?: number | null;
    displayOrder?: number | null;
    priorityStartAt?: Date | string | null;
    priorityEndAt?: Date | string | null;
    displayStartAt?: Date | string | null;
  },
>(contents: T[]) {
  const now = DateTime.now();

  return contents.sort((a, b) => {
    // 1. 表示順序が設定されている場合は表示順序の大きい方を先頭にする
    const aDisplayOrder = a.displayOrder;
    const bDisplayOrder = b.displayOrder;

    // 片方だけが設定されている場合は設定されている方を先頭にする
    if (isNil(aDisplayOrder) && !isNil(bDisplayOrder)) return 1;
    if (!isNil(aDisplayOrder) && isNil(bDisplayOrder)) return -1;

    // 両方とも設定されていて、表示順序が異なる場合は表示順序の小さい方を先頭にする
    if (
      !isNil(aDisplayOrder) &&
      !isNil(bDisplayOrder) &&
      aDisplayOrder !== bDisplayOrder
    ) {
      return aDisplayOrder > bDisplayOrder ? 1 : -1;
    }

    // 2. 優先期間内の場合は優先期間内のものを先頭にする
    const aInPriority =
      a.priorityStartAt &&
      a.priorityEndAt &&
      convertCachedDate(a.priorityStartAt).startOf("day") <= now &&
      now <= convertCachedDate(a.priorityEndAt).endOf("day");
    const bInPriority =
      b.priorityStartAt &&
      b.priorityEndAt &&
      convertCachedDate(b.priorityStartAt).startOf("day") <= now &&
      now <= convertCachedDate(b.priorityEndAt).endOf("day");

    // 片方だけが「優先扱い」なら優先扱いの方を先頭へ
    if (!aInPriority && bInPriority) return 1;
    if (aInPriority && !bInPriority) return -1;

    // 3. conditionScore の大きいほうを前に
    const aScore = a.conditionScore || 0;
    const bScore = b.conditionScore || 0;

    // スコアが異なる場合はスコアの大きいものを先頭にする
    if (aScore !== bScore) {
      return aScore < bScore ? 1 : -1;
    }

    // 4. 表示開始日が設定されている場合は表示開始日が新しいものを先頭にする
    const aDisplayStartAt = a.displayStartAt
      ? convertCachedDate(a.displayStartAt)
      : null;
    const bDisplayStartAt = b.displayStartAt
      ? convertCachedDate(b.displayStartAt)
      : null;

    // 片方だけが設定されている場合は設定されている方を先頭にする
    if (!aDisplayStartAt && bDisplayStartAt) return 1;
    if (aDisplayStartAt && !bDisplayStartAt) return -1;

    // 表示開始日が設定されている場合は表示開始日が新しいものを先頭にする
    if (
      aDisplayStartAt &&
      bDisplayStartAt &&
      aDisplayStartAt !== bDisplayStartAt
    ) {
      return aDisplayStartAt < bDisplayStartAt ? 1 : -1;
    }

    // どれも設定されていない場合は 0 を返す
    return 0;
  });
}
