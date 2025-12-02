import type { YearMonth } from "@/core/types/misc";
import { DateTime, Settings } from "luxon";

Settings.defaultLocale = "ja"; // 言語設定
Settings.defaultZone = "Asia/Tokyo";

const weekdayMap: { [key: string]: string } = {
  "0": "日",
  "1": "月",
  "2": "火",
  "3": "水",
  "4": "木",
  "5": "金",
  "6": "土",
  "7": "日",
};

/**
 * datetimeの変換
 */
export function dateFormat(
  date: Date,
  format?:
    | "yyyy年M月d日"
    | "yyyy年M月d日 HH:mm"
    | "yyyy年M月d日 HH時mm分"
    | "yyyy年M月d日 HH時mm分ss秒"
    | "M月d日"
    | "M月d日 HH:mm"
    | "HH:mm"
    | "yyyy-MM-dd"
    | "yyyy-MM-dd HH:mm:ss"
    | "yyyy/M/d"
    | "yyyyMMdd"
    | "yyyyMMddHHmmss"
    | "yyyy年M月d日 HH:mm:ss",
  withWeekday?: boolean, // 曜日を末尾に追加
) {
  const dateTime = DateTime.fromJSDate(date);
  return (
    dateTime.toFormat(format ?? "yyyy年M月d日") +
    (withWeekday ? `(${weekdayMap[dateTime.weekday.toString()]})` : "")
  );
}

/**
 * 渡された日付が本日かどうかを返す
 */
export function isToday(date: Date) {
  const today = DateTime.now().toFormat("yyyy/M/d");
  const input = DateTime.fromJSDate(date).toFormat("yyyy/M/d");
  return today === input;
}

/**
 * 同じ日付かどうかを返す
 */
export function isSameDate(date1?: Date, date2?: Date) {
  if (!date1 || !date2) {
    return false;
  }
  const date1String = DateTime.fromJSDate(date1).toFormat("yyyy/M/d");
  const date2String = DateTime.fromJSDate(date2).toFormat("yyyy/M/d");
  return date1String === date2String;
}

/**
 * Year, Month, Dayを変換する
 */
export function convertYMDtoDate({
  ymd,
  format,
}: {
  ymd: {
    year: number;
    month: number;
    day: number;
  };
  format?: "yyyy年M月d日" | "yyyy/M/d";
}) {
  return !format || format === "yyyy年M月d日"
    ? `${ymd.year}年${ymd.month}月${ymd.day}日`
    : `${ymd.year}/${ymd.month}/${ymd.day}`;
}

/**
 * 年月をフォーマットする
 */
export function formatYearMonth(yearMonth: { year: number; month: number }) {
  return `${yearMonth.year}年${yearMonth.month}月`;
}

/**
 * 現在の年を返す
 */
export function getCurrentYear() {
  return DateTime.now().year;
}

/**
 * 年の指定からfromとtoを生成する
 * 比較するときは、fromは含んでよい、toは含んではいけない
 *
 * @param year
 * @returns
 */
export function getDateFromTo(year: number) {
  // 指定された年の1/1を取得
  const from = DateTime.fromFormat(`${year}/1/1`, "yyyy/M/d");
  // toは翌年の頭
  const to = from.plus({ years: 1 }).startOf("year");
  return { from: from.toJSDate(), to: to.toJSDate() };
}

/**
 * 開始年から終了年までの年のリストを取得する
 * @param from 開始年
 * @param to 終了年
 * @param includeTo 終了年を含むかどうか(デフォルト：含まない)
 * @returns
 */
export function getYearRange(from: number, to: number, includeTo?: boolean) {
  // toを含むかどうかで終了条件を調整する
  const realTo = includeTo ? to : to - 1;

  const yearList: number[] = [];
  for (let i = from; i <= realTo; i++) {
    yearList.push(i);
  }
  return yearList;
}

/**
 * 年、月を受け取って、その月の初日と最終日を返す
 * @param year
 * @param month
 * @returns
 */
export function getMonthFromTo(yearMonth: YearMonth) {
  const from = DateTime.fromFormat(
    `${yearMonth.year}/${yearMonth.month}/1`,
    "yyyy/M/d",
  );
  const to = from.endOf("month");
  return { from: from.toJSDate(), to: to.toJSDate() };
}

export { DateTime };

/**
 * 当月のYearMonthを返す
 */
export function getCurrentYearMonth(): YearMonth {
  const now = DateTime.now();
  return { year: now.year, month: now.month };
}

/**
 * 生年月日から年齢を計算する
 *
 * @param dateString
 * @returns
 */
export function getAgeFromDateOfBirth(dateString: string) {
  // 与えられた日付を DateTime に変換
  const birthDateTime = DateTime.fromFormat(dateString, "yyyyMMdd");

  // 現在の日付を取得
  const today = DateTime.now();

  // 年齢を計算
  let age = today.year - birthDateTime.year;

  // 生年月日がまだ今年に到達していない場合、年齢を調整
  if (today < birthDateTime.plus({ years: age })) {
    age--;
  }

  return age;
}

/**
 * キャッシュされた日付は ISO 形式で保存されている可能性があるため、ISO 形式の場合は ISO 形式に変換する
 */
export function convertCachedDate(date: Date | string) {
  return typeof date === "string"
    ? DateTime.fromISO(date)
    : DateTime.fromJSDate(date);
}

/**
 * レスポンスの日付を変換する
 */
export function convertResponseDate(date: Date | string | number) {
  return typeof date === "string"
    ? DateTime.fromISO(date)
    : typeof date === "number"
      ? DateTime.fromMillis(date)
      : DateTime.fromJSDate(date);
}
