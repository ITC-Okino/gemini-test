import { createQueryString } from "@/core/lib/utils/url";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import React from "react";

type NavigateOptions = {
  replace?: boolean;
};

/**
 * SearchParamを変更して、ページをリロードする
 */
export function useSearchParamsRefresh() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = React.useTransition();

  // 既存のsearchParamsに新しいパラメータを追加してリフレッシュする。
  const refreshWithSearchParam = React.useCallback(
    (
      {
        appends,
        deletes,
      }: {
        appends?: {
          name: string;
          values: string[];
        }[];
        deletes?: string[];
      },
      { replace = false }: NavigateOptions = {},
    ) => {
      startTransition(() => {
        const newUrl = `${pathname}?${createQueryString({
          appends,
          deletes,
          searchParams: searchParams,
        })}`;

        if (replace) {
          router.replace(newUrl);
        } else {
          router.push(newUrl);
        }
        router.refresh();
      });
    },
    [pathname, router, searchParams],
  );

  // 既存のsearchParamsをすべて削除してリフレッシュする。
  const refreshWithoutSearchParam = React.useCallback(
    ({ replace = false }: NavigateOptions = {}) => {
      startTransition(() => {
        if (replace) {
          router.replace(pathname);
        } else {
          router.push(pathname);
        }
        router.refresh();
      });
    },
    [pathname, router],
  );

  return {
    isPending,
    searchParams: searchParams,
    refreshWithSearchParam,
    refreshWithoutSearchParam,
  };
}
