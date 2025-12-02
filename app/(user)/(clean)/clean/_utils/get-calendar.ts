import type { CleanCalendarType } from "@/app/_config/clean-calendar/types";
import { siteConfig } from "@/app/_config/site-config";

/**
 * 指定された地区のゴミ収集カレンダー情報を取得する関数
 */
export function getCalendar(districtId: string): CleanCalendarType | undefined {
  if (!siteConfig.provider.cleanCalender) {
    return undefined;
  }

  if (!districtId) {
    return undefined;
  }

  return siteConfig.provider.cleanCalender[districtId];
}
