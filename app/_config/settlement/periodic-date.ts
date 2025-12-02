import { DateTime } from "@/core/lib/date";
import { siteConfig } from "../site-config";

/**
 * 精算期間の設定の日付の型。
 */
export type SettlementPeriodicDateConfigValue = `${number}-${number}-${number}`;

/**
 * 精算期間の設定。
 */
export type SettlementPeriodicDateConfig = {
  /** 精算期間の開始日 (yyyy-MM-dd) */
  from: SettlementPeriodicDateConfigValue;
  /** 精算期間の終了日 (yyyy-MM-dd) */
  to: SettlementPeriodicDateConfigValue;
  /** 次回の精算関連の処理日 */
  next?: {
    /** 振り込み予定日 (yyyy-MM-dd) */
    remittance: SettlementPeriodicDateConfigValue;
    /** 引き落とし予定日 (yyyy-MM-dd) */
    withdrawal: SettlementPeriodicDateConfigValue;
  };
};

/**
 * 精算期間の設定。
 */
export type SettlementPeriodicDateTime = {
  /** 精算期間の開始日 */
  from: DateTime;
  /** 精算期間の終了日 */
  to: DateTime;
  /** 次回の精算関連の処理日 */
  next: {
    /** 振り込み予定日 */
    remittance: DateTime;
    /** 引き落とし予定日 */
    withdrawal: DateTime;
  };
};

/**
 * 精算期間の設定の日付の型。
 */
export type SettlementPeriodicDate = {
  /** 精算期間の開始日 */
  from: string;
  /** 精算期間の終了日 */
  to: string;
  /** 次回の精算関連の処理日 */
  next: {
    /** 振り込み予定日 */
    remittance: string;
    /** 引き落とし予定日 */
    withdrawal: string;
  };
};

/**
 * 精算期間の日付のフォーマット。
 */
export const settlementPeriodicDateFormat = "yyyy-MM-dd";

/**
 * 指定された日付が含まれる精算期間の設定を取得する。
 * configs が存在しない場合は、期間を1ヶ月として返却する。
 * 見つかった config に next がない場合は、期間を 1ヶ月 として返却する。
 *
 * @param props.date   検証する日付
 * @param props.config 精算期間の設定（省略時は siteConfig から取得）
 * @returns            指定された日付が含まれる精算期間の設定
 */
export function getSettlementPeriodicDateTime({
  date,
  configs = siteConfig.provider.settlement.periodicDates,
}: {
  date: DateTime;
  configs?: SettlementPeriodicDateConfig[];
}): SettlementPeriodicDateTime {
  const dateFormat = settlementPeriodicDateFormat;

  // 前方一致で検証するため、1個ずつ変換して確認
  if (configs && configs.length > 0) {
    for (let i = 0; i < configs.length; i++) {
      const config = configs[i];
      const from = DateTime.fromFormat(config.from, dateFormat).startOf("day");
      const to = DateTime.fromFormat(config.to, dateFormat).endOf("day");

      // 指定された日付が期間内かチェック
      if (from <= date && date <= to) {
        return {
          from,
          to,
          next: config.next
            ? {
                remittance: DateTime.fromFormat(
                  config.next.remittance,
                  dateFormat,
                ).endOf("day"),
                withdrawal: DateTime.fromFormat(
                  config.next.withdrawal,
                  dateFormat,
                ).endOf("day"),
              }
            : {
                remittance: to
                  .startOf("month")
                  .plus({ months: 1 })
                  .endOf("month"),
                withdrawal: to
                  .startOf("month")
                  .plus({ months: 1 })
                  .endOf("month"),
              },
        };
      }
    }
  }

  // config が見つからなかった場合は 1ヶ月 の期間を返却
  const startDate = date.startOf("month");
  const endDate = date.endOf("month");
  return {
    from: startDate,
    to: endDate,
    next: {
      remittance: startDate.plus({ months: 1 }).endOf("month"),
      withdrawal: startDate.plus({ months: 1 }).endOf("month"),
    },
  };
}

/**
 * 精算期間の設定を精算期間の yyyyMMdd 形式の日付に変換する。
 *
 * @param date 精算期間の設定
 * @returns    精算期間の日付の型
 */
export function convertSettlementPeriodicDate(
  date: SettlementPeriodicDateTime,
): SettlementPeriodicDate {
  const dateFormat = "yyyyMMdd"; // 精算期間の日付のフォーマット
  return {
    from: date.from.toFormat(dateFormat),
    to: date.to.toFormat(dateFormat),
    next: {
      remittance: date.next.remittance.toFormat(dateFormat),
      withdrawal: date.next.withdrawal.toFormat(dateFormat),
    },
  };
}

/**
 * 精算期間の終了日かどうかを確認する。
 *
 * @param date 精算期間の終了日
 * @returns    精算期間の終了日かどうか
 */
export function isSettlementPeriodicEnd({
  date,
  dateTime,
}: {
  date: DateTime;
  dateTime: SettlementPeriodicDateTime;
}) {
  return dateTime.to.endOf("day").equals(date.endOf("day"));
}
