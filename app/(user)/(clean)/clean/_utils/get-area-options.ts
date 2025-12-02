import { CLEAN_CALENDARS } from "@/app/_config/clean-calendar/clean-config";
import { siteConfig } from "@/app/_config/site-config";
import type { GetAreaOptionsReturnType } from "./types";

/**
 * ゴミ収集エリアとその地区の選択肢を生成する関数
 */
export function getAreaOptions(): GetAreaOptionsReturnType {
  if (!siteConfig.provider.cleanCalender) {
    return [];
  }

  // エリアごとの地区情報を格納するマップを初期化
  const areaOptionsMap: Record<
    string,
    {
      id: string;
      name: string;
      districts: { id: string; name: string }[];
    }
  > = {};

  // ゴミ収集カレンダーの設定を走査し、エリアと地区の階層構造を構築
  for (const [calendarKey, calendar] of Object.entries(CLEAN_CALENDARS)) {
    // 新しいエリアの場合、エリア情報を初期化
    if (!areaOptionsMap[calendar.area]) {
      areaOptionsMap[calendar.area] = {
        id: calendar.area,
        name: calendar.area,
        districts: [], // 地区リストを空配列で初期化
      };
    }

    // 該当エリアに地区情報を追加
    areaOptionsMap[calendar.area].districts.push({
      id: calendarKey,
      name: calendar.district,
    });
  }

  // エリアマップを配列に変換して返却
  return Object.values(areaOptionsMap);
}
