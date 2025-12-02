import { DateTime } from "@/core/lib/date";
import { getCalendar } from "./get-calendar";
import { getDailyCleanCollection } from "./get-daily-clean";
import type { WeekSchedule } from "./types";

/**
 * 指定された地区の週間ゴミ収集スケジュールを取得する関数
 * 月曜から金曜までの5日間のスケジュールを返す
 */
export function getWeekSchedule(districtId: string): WeekSchedule[] {
  const calendar = getCalendar(districtId);
  if (!calendar) return [];

  const weekSchedule: WeekSchedule[] = [];
  const today = DateTime.now().startOf("day");
  const currentWeekday = today.weekday;

  // 今日の日付から今週の月曜日を計算
  // 日曜日の場合は前週の月曜日から計算
  const mondayOffset = currentWeekday === 7 ? -6 : 1 - currentWeekday;
  const monday = today.plus({ days: mondayOffset });

  // 月曜から金曜まで（5日間）のスケジュールを生成
  for (let i = 0; i < 5; i++) {
    const currentDate = monday.plus({ days: i });
    const { collections } = getDailyCleanCollection(currentDate, districtId);
    weekSchedule.push({ date: currentDate, collections });
  }

  return weekSchedule;
}
