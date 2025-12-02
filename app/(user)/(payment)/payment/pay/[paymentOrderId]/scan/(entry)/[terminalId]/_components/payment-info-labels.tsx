import { getStoreGenreIcon } from "@/app/(user)/_utils/get-store-genre-icon";
import { getOptionName } from "@/core/lib/options/get-option-name";
import { merchantStoreGenreOptions } from "@/core/lib/options/merchant-store-genre-options";
import Image from "next/image";

type Props = {
  name: string;
  genre: string;
};

/**
 * 支払い先の店舗情報を表示するコンポーネント。
 */
export function PaymentInfoLabels({ name, genre }: Props) {
  const genreName = getOptionName({
    id: genre,
    options: merchantStoreGenreOptions,
  });

  return (
    <div className="flex gap-4">
      <div className="flex items-center justify-center rounded-lg">
        <Image
          src={getStoreGenreIcon(genre)}
          alt={genre}
          width={36}
          height={36}
          className="h-9 w-9 shrink-0"
        />
      </div>
      <div className="flex flex-col gap-2">
        <div className="font-bold text-sm">{name}</div>
        <div className="text-muted-foreground text-xs">{genreName}</div>
      </div>
    </div>
  );
}
