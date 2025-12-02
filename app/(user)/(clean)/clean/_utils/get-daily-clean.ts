import {
  CLEAN_TYPES,
  type CleanTypeKey,
} from "@/app/_config/clean-calendar/types";
import type { DateTime } from "@/core/lib/date";
import { getCalendar } from "./get-calendar";
import type { CleanCollectionType, DailyCleanCollection } from "./types";

/**
 * 指定された日付が収集除外日（祝日など）かどうかをチェックする関数
 */
function isExcludedDate(date: DateTime, districtId: string): boolean {
  const calendar = getCalendar(districtId);
  if (!calendar) return false;

  const dateString = date.toFormat("yyyyMMdd");
  return calendar.excludeDates.includes(dateString);
}

function getNthDayInMonth(date: DateTime, districtId: string): number {
  const calendar = getCalendar(districtId);
  const targetDay = date.weekday;
  const firstDayOfMonth = date.startOf("month");
  let count = 0;
  let currentDate = firstDayOfMonth;

  while (currentDate <= date) {
    if (currentDate.weekday === targetDay) {
      const dateString = currentDate.toFormat("yyyyMMdd");
      if (!calendar?.excludeDates.includes(dateString)) {
        count++;
      }
    }
    currentDate = currentDate.plus({ days: 1 });
  }

  return count;
}

/**
 * 指定された日付がゴミ収集日かどうかを判定する関数
 *
 * 判定ロジック：
 * 1. 指定された曜日かどうかをチェック
 * 2. 特定の週指定がある場合、その週かどうかをチェック
 */
function isCollectionDay(
  date: DateTime,
  pattern: { weekday: number[]; nthDays?: number[] },
  districtId: string,
): boolean {
  const weekday = date.weekday;
  if (!pattern.weekday.includes(weekday)) return false;

  if (!pattern.nthDays) return true;

  const nth = getNthDayInMonth(date, districtId);
  return pattern.nthDays.includes(nth);
}

/**
 * 特定の地区と種別のゴミ収集日かどうかを判定する関数
 *
 * 判定の流れ：
 * 1. 地区のカレンダー情報を取得
 * 2. 除外日かどうかをチェック
 * 3. 指定されたゴミ種別の収集スケジュールを取得
 * 4. 収集パターンに基づいて判定
 */
function isCollectionDayForDistrict(
  date: DateTime,
  districtId: string,
  cleanType: CleanTypeKey,
): boolean {
  const calendar = getCalendar(districtId);
  if (!calendar) return false;

  const dateString = date.toFormat("yyyyMMdd");
  if (calendar.excludeDates.includes(dateString)) {
    return false;
  }

  const schedule = calendar.cleanSchedule[cleanType];
  if (!schedule) return false;

  return isCollectionDay(date, schedule.collectionPattern, districtId);
}

/**
 * 特定の日付における地区のゴミ収集情報を取得する関数
 *
 * 処理の流れ：
 * 1. 除外日（祝日など）のチェック
 * 2. 各ゴミ種別について収集日かどうかを判定
 * 3. 収集対象のゴミ種別の情報（名前、色など）を収集
 *
 * 除外日の場合は空の配列を返します
 */
export function getDailyCleanCollection(
  date: DateTime,
  districtId: string,
): DailyCleanCollection {
  // 除外日の場合は空の配列を返す
  if (isExcludedDate(date, districtId)) {
    return {
      date: date,
      collections: [],
    };
  }

  // 各ゴミ種別について収集日かどうかを判定し、
  // 収集対象のゴミ種別の情報を収集
  const collections: CleanCollectionType[] = Object.keys(CLEAN_TYPES)
    .filter((id) =>
      isCollectionDayForDistrict(
        date,
        districtId,
        id as keyof typeof CLEAN_TYPES,
      ),
    )
    .map((id) => ({
      id: id as keyof typeof CLEAN_TYPES,
      name: CLEAN_TYPES[id as keyof typeof CLEAN_TYPES].name,
      shortName: CLEAN_TYPES[id as keyof typeof CLEAN_TYPES].shortName,
      backgroundColor:
        CLEAN_TYPES[id as keyof typeof CLEAN_TYPES].backgroundColor,
      textColor: CLEAN_TYPES[id as keyof typeof CLEAN_TYPES].textColor,
    }));

  return {
    date,
    collections,
  };
}
