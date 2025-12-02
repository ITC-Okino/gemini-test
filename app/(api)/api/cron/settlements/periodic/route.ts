import {
  convertSettlementPeriodicDate,
  getSettlementPeriodicDateTime,
} from "@/app/_config/settlement/periodic-date";
import { queueCreatingPaymentSettlements } from "@/app/_service/settlement/queue-creating-payment-settlements";
import { DateTime } from "@/core/lib/date";
import {
  logRequest,
  logResponseError,
  logResponseSuccess,
} from "@/core/lib/logger/log-route-handler";
import { db } from "@/db";
import { merchants } from "@/db";
import { type NextRequest, NextResponse } from "next/server";
import { checkCronAuth } from "../../_service/check-cron-auth";
import { checkPeriodicEnd } from "./_service/check-periodic-end";

/** 最大実行時間（300秒） */
export const maxDuration = 300;

/**
 * [概要]
 * Vercel Cron にて日次で実行される API
 */
export async function GET(request: NextRequest) {
  try {
    logRequest({ request });

    // クーロン認証
    const cronAuth = checkCronAuth(request);
    if (!cronAuth.ok) return cronAuth.response;

    // 期間を取得（１日前として扱う）
    const date = DateTime.now().minus({ days: 1 }).startOf("day");

    // 精算期間の設定を取得
    const dateTime = getSettlementPeriodicDateTime({ date });

    // 精算期間の終了日かどうかを確認
    const periodicEnd = checkPeriodicEnd({ date, dateTime });
    if (!periodicEnd.ok) {
      logResponseSuccess({ request, data: periodicEnd.message });
      return periodicEnd.response;
    }

    // 加盟店を全て取得する
    const merchantList = await db.select({ id: merchants.id }).from(merchants);
    await queueCreatingPaymentSettlements({
      merchantIds: merchantList.map((merchant) => merchant.id),
      periodicDate: convertSettlementPeriodicDate(dateTime),
    });

    // 正常系レスポンスを返す
    const message = "精算データのキューイングが完了しました。";
    logResponseSuccess({ request, data: message });
    return NextResponse.json(message, { status: 200 });

    // 予期せぬエラーが発生した場合は、ログを出力
  } catch (e) {
    logResponseError({ request, error: e as Error });
    return NextResponse.json("予期せぬエラーが発生しました。", { status: 500 });
  }
}
