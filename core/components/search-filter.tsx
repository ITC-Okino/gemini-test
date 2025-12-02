"use client";

import { useSearchParamsRefresh } from "@/core/components/data-table/use-search-params-refresh";
import { Input } from "@/core/components/ui/input";
import { Search } from "lucide-react";
import { useCallback, useState } from "react";

/**
 * キーワード検索フィルター
 */
export default function SearchFilter({
  searchParamName,
  placeholder,
  defaultValue = "",
}: {
  searchParamName: string; // 検索パラメータ名
  placeholder: string; // 検索フィールドのプレースホルダー
  defaultValue?: string; // デフォルト値
}) {
  const { refreshWithSearchParam } = useSearchParamsRefresh();
  const [searchValue, setSearchValue] = useState(defaultValue);

  // 検索実行
  const handleSearch = useCallback(() => {
    if (searchValue && searchValue.trim().length > 0) {
      refreshWithSearchParam({
        appends: [{ name: searchParamName, values: [searchValue.trim()] }],
      });
    } else {
      // 検索条件のクリア
      refreshWithSearchParam({
        deletes: [searchParamName],
      });
    }
  }, [searchValue, searchParamName, refreshWithSearchParam]);

  // フォーム送信時の処理
  const handleSubmit = useCallback(
    (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      handleSearch();
    },
    [handleSearch],
  );

  return (
    <form className="flex w-full gap-2" onSubmit={handleSubmit}>
      <div className="relative flex-1">
        <Search className="-translate-y-1/2 absolute top-1/2 left-3 h-4 w-4 text-muted-foreground" />
        <Input
          className="pl-9"
          placeholder={placeholder}
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          type="search"
        />
      </div>
    </form>
  );
}
