import type { SelectOption } from "@/core/types/fields";
import { MerchantStoreGenreEnum } from "@/db/schema/merchant.enum";

/**
 * 加盟店店舗ジャンル選択肢
 */
export const merchantStoreGenreOptions: SelectOption[] = [
  { id: MerchantStoreGenreEnum.RESTAURANT, name: "グルメ・飲食店" },
  { id: MerchantStoreGenreEnum.RETAIL, name: "スーパーマーケット・コンビニ" },
  { id: MerchantStoreGenreEnum.PHARMACY, name: "ドラッグストア・薬局" },
  { id: MerchantStoreGenreEnum.ELECTRONICS, name: "家電量販店" },
  { id: MerchantStoreGenreEnum.AUTOMOTIVE, name: "自動車関連" },
  { id: MerchantStoreGenreEnum.MEDICAL, name: "病院・クリニック" },
  { id: MerchantStoreGenreEnum.TOURISM, name: "宿泊・観光施設" },
  { id: MerchantStoreGenreEnum.COMPLEX, name: "複合施設" },
  { id: MerchantStoreGenreEnum.OTHER, name: "その他" },
];
