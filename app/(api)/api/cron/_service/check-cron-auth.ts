import { type NextRequest, NextResponse } from "next/server";

/**
 * クローン認証を行う
 *
 * @ref {@link https://vercel.com/docs/cron-jobs/manage-cron-jobs#securing-cron-jobs}
 */
export function checkCronAuth(request: NextRequest) {
  const authHeader = request.headers.get("authorization");

  // 認証ヘッダーが一致した場合は、正常系レスポンスを返す
  if (authHeader === `Bearer ${process.env.CRON_SECRET}`) {
    return { ok: true as const };
  }

  // 認証エラーレスポンスを返却
  return {
    ok: false as const,
    response: NextResponse.json("Unauthorized", { status: 401 }),
  };
}
