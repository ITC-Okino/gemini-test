import { siteConfig } from "@/app/_config/site-config";
import type { SelectOption } from "@/core/types/fields";

/**
 * 自治体の興味があるジャンル一覧を取得する
 */
export function getProviderInterestedGenre(): SelectOption[] {
  // 自治体の興味があるジャンル一覧を取得
  return siteConfig.provider.settings.interestGenre.map((each) => ({
    id: each,
    name: each,
  }));
}

// 自治体の興味があるジャンル一覧を取得する
export type GetProviderInterestedGenreReturnType = SelectOption[];
