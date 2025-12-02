import { createPaymentSettlements } from "@/app/_service/settlement/create-payment-settlements";
import { ValidationError } from "@/core/lib/exceptions";
import { logResponseError } from "@/core/lib/logger/log-route-handler";
import { logRequest } from "@/core/lib/logger/log-route-handler";
import { defineQstashAppRouter } from "@/core/lib/upstash/receiver";
import { type NextRequest, NextResponse } from "next/server";

/** 最大実行時間（300秒） */
export const maxDuration = 300;

/**
 * [概要]
 * 加盟店精算処理を実行する
 */
export const POST = defineQstashAppRouter(async (request: NextRequest) => {
  try {
    logRequest({ request });

    // リクエストボディを取得
    const body = await request.json();

    // 精算データを生成（リクエストボディの検証は createPaymentSettlements で検証される）
    await createPaymentSettlements(body);

    // 正常系レスポンスを返す
    return NextResponse.json(null, { status: 200 });

    // 予期せぬエラーが発生した場合は、ログを出力
  } catch (e) {
    logResponseError({ request, error: e as Error });
    return e instanceof ValidationError
      ? NextResponse.json("Invalid request body", { status: 400 })
      : NextResponse.json("Unexpected", { status: 500 });
  }
});
