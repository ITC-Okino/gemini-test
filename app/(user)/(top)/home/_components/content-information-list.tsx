"use client";

import LinkList from "@/app/(user)/_components/link-list";
import { SquareDashedMousePointer } from "lucide-react";
import useSWRImmutable from "swr/immutable";
import { listPersonalizedContentInformationAction } from "../_service/list-personalized-content-information-action";

/**
 * [概要]
 * パーソナライズコンテンツ一覧を表示する。
 */
export default function ContentInformationList() {
  // キャッシュを用いて取得する
  const { data: contents, isValidating: isValidatingContents } =
    useSWRImmutable(
      "content-information-list",
      () =>
        listPersonalizedContentInformationAction()
          .then((result) => result.data)
          .catch(() => null),
      { refreshInterval: 86400 * 1000 },
    );

  // コンテンツがない場合
  const isEmptyContents = contents?.length === 0;

  return (
    <div className="relative">
      {!isValidatingContents && !isEmptyContents && !!contents ? (
        <LinkList
          gap={false}
          rounded="xl"
          links={contents.map((content) => ({
            label: content.title,
            content: content.heading || undefined,
            href: content.linkUrl || `/contents/info/${content.slug}`,
            newTab: !!content.linkUrl,
            size: "md",
            variant: "outline",
          }))}
        />
      ) : (
        <LinkList
          gap={false}
          rounded="xl"
          links={Array.from({ length: 3 }).map((_, index) => ({
            isSkeleton: true,
            label: `${index}`,
            content: `${index}`,
            href: "",
            size: "md",
            variant: "outline",
          }))}
        >
          {isEmptyContents ? (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-xl border bg-background text-muted-foreground">
              <SquareDashedMousePointer className="h-10 w-10" />
              <p className="text-sm">本日のお知らせはありません</p>
            </div>
          ) : null}
        </LinkList>
      )}
    </div>
  );
}
