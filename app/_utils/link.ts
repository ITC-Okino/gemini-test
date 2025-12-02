/**
 * プラットフォームに応じたリンク
 */
export type PlatformLink = {
  iphone: string;
  android: string;
  other: string;
};

/**
 * プラットフォームに応じたリンクを返す。
 */
export function getPlatformLink(link: PlatformLink) {
  // navigator がない場合は other を返す
  if (typeof navigator === "undefined") {
    return link.other;
  }

  // ユーザーエージェントを取得
  const userAgent = navigator.userAgent || navigator.vendor;

  // iOS（iPhone, iPod, iPad）判定
  const isIOS = /iPad|iPhone|iPod/i.test(userAgent);
  if (isIOS) {
    return link.iphone;
  }

  // Android 判定
  const isAndroid = /android/i.test(userAgent);
  if (isAndroid) {
    return link.android;
  }

  // その他
  return link.other;
}
