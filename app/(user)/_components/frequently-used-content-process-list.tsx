import { Suspense } from "react";
import {
  type FrequentlyUsedContentProcessListResult,
  listFrequentlyUsedContentProcess,
} from "../_service/content/list-frequently-used-content-process";
import AppLinks from "./app-links";

type Props = {
  /** @default undefined */
  limit?: number;

  /** @default true */
  viewAllUrl?: boolean;

  /** @default false */
  suspense?: boolean;
};

/**
 * よく利用される手続きのリスト
 */
export function FrequentlyUsedContentProcessList({
  limit,
  viewAllUrl,
  suspense,
}: Props) {
  // スケルトンの値が指定されていない場合は、スケルトンを表示
  if (!suspense) {
    return (
      <AsyncFrequentlyUsedContentProcessList
        limit={limit}
        viewAllUrl={viewAllUrl}
      />
    );
  }

  // スケルトンの値が指定されている場合は、Suspense でラップして表示
  return (
    <Suspense
      fallback={
        <FrequentlyUsedContentProcessListContent
          limit={limit}
          isSkeleton={true}
        />
      }
    >
      <AsyncFrequentlyUsedContentProcessList
        limit={limit}
        viewAllUrl={viewAllUrl}
      />
    </Suspense>
  );
}

/**
 * よく利用される手続きのリストを非同期に取得して表示する
 */
async function AsyncFrequentlyUsedContentProcessList({
  limit,
  viewAllUrl,
}: Pick<Props, "limit" | "viewAllUrl">) {
  return (
    <FrequentlyUsedContentProcessListContent
      limit={limit}
      viewAllUrl={viewAllUrl}
      processes={await listFrequentlyUsedContentProcess()}
    />
  );
}

type ContentProps = Props &
  (
    | {
        isSkeleton?: false;
        processes: FrequentlyUsedContentProcessListResult;
      }
    | {
        isSkeleton: true;
        processes?: undefined;
      }
  );

/**
 * よく利用される手続きのリスト
 */
export function FrequentlyUsedContentProcessListContent({
  limit,
  isSkeleton,
  viewAllUrl,
  processes,
}: ContentProps) {
  const viewableLimit = limit ? limit - (viewAllUrl ? 1 : 0) : undefined;
  const viewableProcesses =
    processes && viewableLimit !== 0
      ? viewableLimit && processes.length > viewableLimit
        ? processes.slice(0, viewableLimit)
        : processes
      : null;

  // スケルトンの時、もしくは、コンテンツがあるときのみ表示
  return isSkeleton || (viewableProcesses && viewableProcesses.length > 0) ? (
    <AppLinks
      title="よく利用される手続き"
      viewAllUrl={viewAllUrl ? "/process" : undefined}
      links={
        viewableProcesses
          ? viewableProcesses.map((process) => ({
              name: process.title,
              url: process.linkUrl,
              icon: process.iconUrl,
            }))
          : Array.from({ length: limit || 0 }).map((_) => ({
              isSkeleton: true,
            }))
      }
    />
  ) : null;
}
