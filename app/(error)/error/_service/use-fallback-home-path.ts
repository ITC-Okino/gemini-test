import type { ErrorCardFallbackButtonProps } from "@/core/components/error-card-fallback-button";
import { usePathname } from "next/navigation";

/**
 * 現在のパスがホームページのパスかどうかを判定する
 */
export function isHomePath(pathname: string) {
  return (
    pathname === "/provider" ||
    pathname === "/merchant" ||
    pathname === "/store" ||
    pathname === "/home"
  );
}

/**
 * ホームパスを取得する
 */
export function getFallbackHomePath(pathname: string) {
  if (pathname.startsWith("/provider")) {
    return "/provider";
  }

  if (pathname.startsWith("/merchant")) {
    return "/merchant";
  }

  if (pathname.startsWith("/store")) {
    return "/store";
  }

  return "/home";
}

/**
 * ログイン画面のパスを取得する
 */
export function getLoginPath(pathname: string) {
  if (pathname.startsWith("/provider")) {
    return "/provider/login";
  }

  if (pathname.startsWith("/merchant")) {
    return "/merchant/login";
  }

  if (pathname.startsWith("/store")) {
    return "/store/login";
  }

  return "/login";
}

/**
 * フォールバックボタンのプロパティを作成する
 *
 * - ホーム画面でのエラーの場合： ログイン画面へ
 * - ホーム以外でのエラーの場合： ホームに戻る
 */
export function useMainFallbackButtonProps(
  props: Pick<ErrorCardFallbackButtonProps, "variant" | "className"> = {},
) {
  const pathname = usePathname();

  return isHomePath(pathname)
    ? {
        ...props,
        label: "ログイン画面へ",
        path: getLoginPath(pathname),
      }
    : {
        ...props,
        label: "ホームに戻る",
        path: getFallbackHomePath(pathname),
      };
}
