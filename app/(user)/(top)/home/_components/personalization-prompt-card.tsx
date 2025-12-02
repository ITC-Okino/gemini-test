"use client";

import LinkItem from "@/app/(user)/_components/link-item";
import { UserPen } from "lucide-react";
import useSWRImmutable from "swr/immutable";
import isUnsetPersonalizationAction from "../_service/is-unset-personalization-action";

/**
 * パーソナライズ情報の設定を催促するカード
 */
export default function PersonalizationPromptCard() {
  // キャッシュを用いて取得する
  const { data: isUnset } = useSWRImmutable(
    "is-unset-personalization",
    () =>
      isUnsetPersonalizationAction()
        .then((result) => (result.ok ? result.data : false))
        .catch(() => false),
    { refreshInterval: 86400 * 1000 },
  );

  return isUnset ? (
    <LinkItem
      label="パーソナル情報が未設定です"
      content="簡単な入力で、より最適なお知らせやコンテンツをお届けできます"
      href="/account/personalization/view"
      variant="outline"
      icon={UserPen}
    />
  ) : null;
}
