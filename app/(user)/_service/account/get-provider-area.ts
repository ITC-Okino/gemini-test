import { siteConfig } from "@/app/_config/site-config";
import type { SelectOption } from "@/core/types/fields";

/**
 * 自治体のエリア一覧を取得する
 */
export function getProviderArea(): SelectOption[] {
  // 自治体のエリア一覧を取得
  const area = siteConfig.provider.settings.area;
  return area.map((each) => ({
    id: each,
    name: each,
  }));
}

// 自治体のエリア一覧を取得する
export type GetProviderAreaReturnType = SelectOption[];
