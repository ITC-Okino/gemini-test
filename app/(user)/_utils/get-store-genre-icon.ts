import type { MerchantStoreGenreFilterType } from "../(stores)/stores/map/_service/list-stores";

/**
 * 店舗ジャンルのアイコンを取得する
 */
export function getStoreGenreIcon(genre: MerchantStoreGenreFilterType) {
  return `/images/store-genre/${genre.toLowerCase()}.svg`;
}
