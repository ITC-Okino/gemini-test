import { DateTime } from "@/core/lib/date";
import { NextResponse } from "next/server";

/**
 * 月次に実行されたかを確認する関数。
 */
export function checkMonthlyStart(
  options: {
    message?: string;
  } = {},
) {
  // 日本時間で月初（1日）かどうかをチェック
  if (DateTime.now().day === 1) {
    return { ok: true as const };
  }

  // 月初でない場合は正常系レスポンスを返す
  return {
    ok: false as const,
    response: NextResponse.json(
      options.message ?? "月初（1日）のみ実行されます。",
      { status: 200 },
    ),
  };
}
