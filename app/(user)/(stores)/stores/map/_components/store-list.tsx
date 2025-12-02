import { getStoreGenreIcon } from "@/app/(user)/_utils/get-store-genre-icon";
import { getOptionName } from "@/core/lib/options/get-option-name";
import { merchantStoreGenreOptions } from "@/core/lib/options/merchant-store-genre-options";
import { AlertCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ListStoresType } from "../_service/list-stores";

type Props = {
  result: ListStoresType;
};

/**
 * 店舗一覧コンポーネント
 */
export default function StoreList({ result }: Props) {
  return (
    <>
      {result.length === 0 ? (
        <div className="flex gap-4 rounded-lg border border-border p-4">
          <AlertCircle className="size-6 shrink-0" />
          <div className="flex flex-col gap-1">
            <h3>このエリアで使えるお店が見つかりませんでした</h3>
            <p className="text-sm">条件を変更して再度お試しください</p>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          {result.map((store, index) => (
            <StoreListItem key={`${store.id}-${index}`} store={store} />
          ))}
        </div>
      )}
    </>
  );
}

type Store = ListStoresType[number];

/** 店舗表示情報 */
interface StoreDisplayInfo {
  icon: string;
  genreName: string;
}

type GetStoreDisplayInfoProps = {
  store: Store;
};

/** 店舗一覧の表示情報を取得 */
function getStoreDisplayInfo({
  store,
}: GetStoreDisplayInfoProps): StoreDisplayInfo {
  const genre = getOptionName({
    options: merchantStoreGenreOptions,
    id: store.genre,
  });

  return {
    genreName: genre ?? "",
    icon: genre ? getStoreGenreIcon(store.genre) : "",
  };
}

type StoreListItemProps = {
  store: Store;
};

/**
 * 店舗一覧コンポーネント
 */
function StoreListItem({ store }: StoreListItemProps) {
  const displayInfo = getStoreDisplayInfo({ store });

  return (
    <Link
      href={`./${store.id}`}
      className="flex items-center gap-5 rounded-lg border border-border p-4"
      prefetch={false}
    >
      <Image
        src={displayInfo.icon}
        alt={store.genre}
        width={32}
        height={32}
        className="shrink-0"
      />

      <div className="flex flex-col gap-1">
        <div className="font-bold text-sm">{store.name}</div>
        <div className="text-xs">{displayInfo.genreName}</div>
      </div>
    </Link>
  );
}
