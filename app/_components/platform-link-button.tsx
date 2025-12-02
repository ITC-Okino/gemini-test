"use client";

import { type PlatformLink, getPlatformLink } from "../_utils/link";

/**
 * プラットフォームに応じたリンクボタン
 */
export default function PlatformLinkPlaneButton({
  url,
  ...props
}: React.JSX.IntrinsicElements["button"] & {
  url: string | PlatformLink;
  external?: boolean;
}) {
  /**
   * クリック時の処理
   */
  function onClick(event: React.MouseEvent<HTMLButtonElement>) {
    props.onClick?.(event);

    // プラットフォームに応じたリンクを取得
    const link = typeof url === "string" ? url : getPlatformLink(url);

    // 外部リンクかどうか
    const external =
      typeof props.external === "boolean"
        ? props.external
        : link.startsWith("http");

    // 外部リンクの場合は新規タブで開く
    if (link) {
      window.open(link, external ? "_blank" : undefined);
    }
  }

  return <button {...props} onClick={onClick} />;
}
