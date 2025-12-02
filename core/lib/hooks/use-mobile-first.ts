import { usePathname } from "next/navigation";

// 利用者アプリ、または店舗アプリでモバイル向けレイアウトかどうかを判断する。
export function useMobileFirst() {
  const pathname = usePathname();
  // 利用者アプリ、または店舗アプリでモバイル向けレイアウトかどうかを判断する。
  return !pathname.startsWith("/provider") && !pathname.startsWith("/merchant");
}
