import {
  logRequest,
  logResponseError,
} from "@/core/lib/logger/log-route-handler";
import { type NextRequest, NextResponse } from "next/server";
import { checkCronAuth } from "../_service/check-cron-auth";
import { cancelUserAccount } from "./_service/cancel-user-account";

/** 最大実行時間（300秒） */
export const maxDuration = 300;

/**
 * [概要]
 * Vercel Cron にて日次で実行される API
 */
export async function GET(request: NextRequest) {
  try {
    logRequest({ request });

    // クローン認証
    const cronAuth = checkCronAuth(request);
    if (!cronAuth.ok) return cronAuth.response;

    // スクリプトの実行
    await Promise.all([
      // 利用者退会処理
      cancelUserAccount(),
    ]);

    // 正常系レスポンスを返す
    return NextResponse.json(null, { status: 200 });

    // 予期せぬエラーが発生した場合は、ログを出力
  } catch (e) {
    logResponseError({ request, error: e as Error });
    return NextResponse.json("Unexpected", { status: 500 });
  }
}
