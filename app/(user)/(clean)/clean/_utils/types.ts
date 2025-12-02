import type { CleanTypeKey } from "@/app/_config/clean-calendar/types";
import type { DateTime } from "@/core/lib/date";
import type { SelectOption } from "@/core/types/fields";

/**
 * エリア選択オプションの型定義
 * エリアとその配下の地区情報を持つ
 */
export interface AreaOption extends SelectOption {
  districts: SelectOption[];
}

/**
 * エリア選択オプションの配列型
 * 地域選択UIで使用
 */
export type GetAreaOptionsReturnType = AreaOption[];

/**
 * ゴミの収集種別情報の型定義
 */
export interface CleanCollectionType {
  id: CleanTypeKey;
  name: string;
  shortName: string;
  backgroundColor: string;
  textColor: string;
}

/**
 * 日別のゴミ収集情報の型定義
 */
export interface DailyCleanCollection {
  /** 対象日付 */
  date: DateTime;
  /** その日に収集されるゴミの種別情報の配列 */
  collections: CleanCollectionType[];
}

/**
 * 週間スケジュールの型定義
 */
export type WeekSchedule = {
  date: DateTime;
  collections: CleanCollectionType[];
};
