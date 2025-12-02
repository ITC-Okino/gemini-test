import { ipAddress } from "@vercel/functions";
import { getSessionCookie } from "better-auth/cookies";
import { type NextRequest, NextResponse } from "next/server";

/**
 * @see {@link https://www.better-auth.com/docs/integrations/next#middleware | better-auth middleware guide}
 */
export async function middleware(request: NextRequest) {
  // リクエストの情報を分解する
  const url = new URL(request.url);
  const pathname = url.pathname;
  const search = url.search;
  const host = url.host;
  const ip = ipAddress(request) ?? "127.0.0.1";

  // OAuth2エラーのハンドリング
  if (pathname.startsWith("/api/auth/oauth2/callback/")) {
    const errorParam = url.searchParams.get("error");
    const errorDescription = url.searchParams.get("error_description");

    // エラーがある場合は専用のエラーページにリダイレクト
    if (errorParam) {
      const errorPageUrl = new URL(`${request.nextUrl.origin}/error/oauth`);
      if (errorDescription) {
        errorPageUrl.searchParams.set("error_description", errorDescription);
      }
      return NextResponse.redirect(errorPageUrl);
    }
  }

  // セッションクッキーが存在するかどうか
  const sessionCookie = getSessionCookie(request);
  const hasSessionCookie = !!sessionCookie;

  // ログを出力
  console.debug("middleware", {
    hasSessionCookie,
    pathname,
    search,
    host,
    ip,
  });

  // ログインページのパスかどうか
  const isLoginPath = pathname.includes("/login");

  // OAuthコールバックパスかどうか（コールバック処理中はセッションがまだないため除外）
  const isOAuthCallbackPath = pathname.startsWith("/api/auth/oauth2/callback/");

  // セッションが存在しなく、特定のパスでない場合はログイン画面にリダイレクト
  if (!hasSessionCookie && !isLoginPath && !isOAuthCallbackPath) {
    const from = new URLSearchParams({ from: pathname }).toString();

    if (pathname.startsWith("/provider")) {
      return NextResponse.redirect(
        new URL(`${request.nextUrl.origin}/provider/login?${from}`),
      );
    }
    if (pathname.startsWith("/merchant")) {
      return NextResponse.redirect(
        new URL(`${request.nextUrl.origin}/merchant/login?${from}`),
      );
    }
    if (pathname.startsWith("/store")) {
      return NextResponse.redirect(
        new URL(`${request.nextUrl.origin}/store/login?${from}`),
      );
    }
    if (pathname.startsWith("/")) {
      return NextResponse.redirect(
        new URL(`${request.nextUrl.origin}/login?${from}`),
      );
    }
  }

  // 次のミドルウェアへ
  return NextResponse.next();
}

/**
 * ミドルウェアの設定。
 */
export const config = {
  // 静的ファイルは対象外
  matcher: [
    // 自治体
    "/provider/:path*",

    // 加盟店
    "/merchant/:path*",

    // 店舗
    "/store/:path*",

    // 利用者
    "/account/:path*",
    "/settings/:path*",
    "/payment/:path*",

    // OAuth2コールバック
    "/api/auth/oauth2/callback/:path*",
  ],
};
