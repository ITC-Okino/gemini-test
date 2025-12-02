import { getStoreGenreIcon } from "@/app/(user)/_utils/get-store-genre-icon";
import { getOptionName } from "@/core/lib/options/get-option-name";
import { merchantStoreGenreOptions } from "@/core/lib/options/merchant-store-genre-options";
import type { MerchantStoreGenreType } from "@/db/schema/merchant.enum";
import { AlertCircleIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

type Props = {
  stores: {
    id: string;
    name: string;
    genre: MerchantStoreGenreType;
  }[];
};

/**
 * 店舗一覧を表示するコンポーネント。
 */
export function StoreList({ stores }: Props) {
  return stores.length > 0 ? (
    <div className="flex flex-col gap-2">
      {stores.map((store) => (
        <StoreListItem key={store.id} store={store} />
      ))}
    </div>
  ) : (
    <div className="flex items-center gap-2 rounded-lg border p-4 text-muted-foreground text-sm">
      <AlertCircleIcon className="size-4" />
      使えるお店が見つかりませんでした
    </div>
  );
}

/**
 * 店舗一覧の各店舗リンクを表示するコンポーネント。
 */
function StoreListItem({
  store,
}: { store: { id: string; name: string; genre: string } }) {
  const genreName = getOptionName({
    id: store.genre,
    options: merchantStoreGenreOptions,
  });

  return (
    <Link
      href={`/stores/${store.id}`}
      className="flex gap-4 rounded-lg border p-4"
      key={store.id}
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
      <div className="flex flex-col gap-1">
        <div className="font-bold text-sm">{store.name}</div>
        <div className="text-muted-foreground text-xs">{genreName}</div>
      </div>
    </Link>
  );
}
