import {
  type SettlementPeriodicDateTime,
  isSettlementPeriodicEnd,
} from "@/app/_config/settlement/periodic-date";
import type { DateTime } from "@/core/lib/date";
import { NextResponse } from "next/server";

/**
 * 精算期間の終了日かどうかを確認する関数。
 */
export function checkPeriodicEnd(options: {
  date: DateTime;
  dateTime: SettlementPeriodicDateTime;
  message?: string;
}) {
  // 精算期間の終了日かどうかをチェック
  if (isSettlementPeriodicEnd(options)) {
    return { ok: true as const };
  }

  // 精算期間の終了日でない場合は正常系レスポンスを返す
  const message = options.message ?? "精算期間の終了日のみ実行されます。";
  return {
    ok: false as const,
    message,
    response: NextResponse.json(message, { status: 200 }),
  };
}
