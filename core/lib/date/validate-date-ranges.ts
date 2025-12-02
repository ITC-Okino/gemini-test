import { ForbiddenError } from "../exceptions";
import { DateTime } from "./date";

/**
 * 期間の範囲チェック
 */
export function validateDateRange(props: {
  from?: Date;
  to?: Date;
  maxSearchDays?: number;
}) {
  const { from, to, maxSearchDays } = props;
  if (from && to) {
    // fromとtoが両方指定されている場合
    const diffInDays = DateTime.fromJSDate(from).diff(
      DateTime.fromJSDate(to),
      "days",
    ).days;

    // 30日以内、または今月・先月の場合は許可
    if (maxSearchDays && diffInDays > maxSearchDays) {
      throw new ForbiddenError(`検索期間は最大${maxSearchDays}日までです`);
    }

    // 終了日が開始日より前の場合はエラー
    if (to < from) {
      throw new ForbiddenError("終了日は開始日より後の日付を指定してください");
    }
  } else if (from || to) {
    // fromかtoのどちらか片方のみ指定されている場合
    throw new ForbiddenError("開始日と終了日の両方を指定してください");
  }
}
