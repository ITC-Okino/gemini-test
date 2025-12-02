"use client";

import { getStoreGenreIcon } from "@/app/(user)/_utils/get-store-genre-icon";
import { Button } from "@/core/components/ui/button";
import { getOptionName } from "@/core/lib/options/get-option-name";
import { merchantStoreGenreOptions } from "@/core/lib/options/merchant-store-genre-options";
import { cn } from "@/core/lib/utils";
import type { MerchantStoreGenreType } from "@/db/schema/merchant.enum";
import { CheckCircle2 } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

type Props = {
  stores: {
    id: string;
    name: string;
    genre: MerchantStoreGenreType;
  }[];
  onSelectionChange: (
    selectedStore: {
      id: string;
      name: string;
    } | null,
  ) => void;
};

/**
 * 店舗選択コンポーネント
 */
export function StoreSelector({ stores, onSelectionChange }: Props) {
  // 選択中の店舗
  const [selectedStore, setSelectedStore] = useState<{
    id: string;
    name: string;
  } | null>(null);

  // 店舗をクリックしたときの処理
  const handleStoreClick = (store: { id: string; name: string }) => {
    const newSelectedStore = selectedStore?.id === store.id ? null : store;
    // 選択中の店舗を更新
    setSelectedStore(newSelectedStore);
    // 選択中の店舗を変更したことを親コンポーネントに通知
    onSelectionChange(newSelectedStore);
  };

  return (
    <div className="flex flex-col gap-2">
      {stores.map((store) => (
        <StoreListItem
          key={store.id}
          store={store}
          isSelected={selectedStore?.id === store.id}
          onClick={() => handleStoreClick(store)}
        />
      ))}
    </div>
  );
}

/**
 * 店舗一覧の各店舗アイテムを表示するコンポーネント（選択可能）
 */
function StoreListItem({
  store,
  isSelected,
  onClick,
}: {
  store: { id: string; name: string; genre: string };
  isSelected: boolean;
  onClick: () => void;
}) {
  const genreName = getOptionName({
    id: store.genre,
    options: merchantStoreGenreOptions,
  });

  return (
    <Button
      onClick={onClick}
      variant="outline"
      className={cn(
        "flex h-auto justify-between rounded-lg p-4 transition-colors",
        isSelected && "border-primary bg-primary/10",
      )}
    >
      <div className="flex justify-center rounded-lg">
        <Image
          src={getStoreGenreIcon(store.genre)}
          alt={store.genre}
          width={32}
          height={32}
          className="h-8 w-8 shrink-0"
        />
      </div>
      <div className="ml-4 flex w-full flex-col items-start gap-1">
        <div className="font-bold text-sm">{store.name}</div>
        <div className="text-muted-foreground text-xs">{genreName}</div>
      </div>

      <div className="ml-3 w-6">
        {isSelected && <CheckCircle2 className="size-6 text-primary" />}
      </div>
    </Button>
  );
}
