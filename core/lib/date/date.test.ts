import {
  DateTime,
  getDateFromTo,
  getMonthFromTo,
  getYearRange,
} from "@/core/lib/date";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("日付関連のテスト", async () => {
  beforeEach(() => {
    // tell vitest we use mocked time
    vi.useFakeTimers();
  });

  afterEach(() => {
    // restoring date after each test run
    vi.useRealTimers();
  });

  // LUXONの動作確認
  it("luxon", async () => {
    const date = new Date("2023-06-14T03:00:00.000Z"); // 日本時間で12:00
    vi.setSystemTime(date);

    const date2 = new Date("2023-06-23T03:00:00.000Z"); // 日本時間で12:00。金曜日
    const datetime2 = DateTime.fromJSDate(date2);
    expect(datetime2.weekday).toBe(5);
    // 土曜日
    const saturday = datetime2.plus({ days: 1 });
    expect(saturday.weekday).toBe(6);

    const sunday = saturday.plus({ days: 1 });
    expect(sunday.weekday).toBe(7);
    // yyy-MM-ddへ変換
    const converted = sunday.toFormat("yyyy-MM-dd");
    expect(converted).toBe("2023-06-25");

    const date3 = DateTime.fromFormat("2023/06/25", "yyyy/M/d");
    expect(date3.invalidReason).toBe(null);
    expect(date3.month).toBe(6);

    // 変換できない
    const date4 = DateTime.fromFormat("2023年06月25", "yyyy/M/d");
    expect(date4.invalidReason).toBe("unparsable");

    // diffのテスト

    const date5 = DateTime.now().minus({ seconds: 5 });
    const diff = date5.diffNow(["seconds"]);
    expect(diff.seconds).toBe(-5);
  });

  it("年を指定すると開始日終了日を返す", async () => {
    const date = new Date("2024-02-08T03:00:00.000Z"); // 日本時間で12:00
    vi.setSystemTime(date);
    const today = DateTime.now();

    const actual = getDateFromTo(today.year);
    expect(actual.from).toEqual(new Date("2023-12-31T15:00:00.000Z"));
    expect(actual.to).toEqual(new Date("2024-12-31T15:00:00.000Z"));

    const actual2022 = getDateFromTo(2022);
    expect(actual2022.from).toEqual(new Date("2021-12-31T15:00:00.000Z"));
    expect(actual2022.to).toEqual(new Date("2022-12-31T15:00:00.000Z"));
  });

  it("開始年から終了年までの年のリストを取得する", async () => {
    // 第３引数で、終了年を含むかどうかを指定できる
    expect(getYearRange(2022, 2025, false)).toEqual([2022, 2023, 2024]);
    expect(getYearRange(2022, 2025, true)).toEqual([2022, 2023, 2024, 2025]);
    // デフォルトは含まない
    expect(getYearRange(2022, 2025)).toEqual([2022, 2023, 2024]);
  });

  it("年、月を受け取って、その月の初日と最終日を返す", async () => {
    expect(getMonthFromTo({ year: 2024, month: 2 })).toEqual({
      from: new Date(2024, 2 - 1, 1),
      to: DateTime.fromJSDate(new Date(2024, 3 - 1, 1))
        .plus({ millisecond: -1 })
        .toJSDate(),
    });
    expect(getMonthFromTo({ year: 2024, month: 3 })).toEqual({
      from: new Date(2024, 3 - 1, 1),
      to: DateTime.fromJSDate(new Date(2024, 4 - 1, 1))
        .plus({ millisecond: -1 })
        .toJSDate(),
    });
  });

  it("日付の最終チェック", async () => {
    const to = DateTime.fromFormat("2024-02-08", "yyyy-MM-dd").plus({
      days: 1,
    });

    expect(to.toJSDate().toISOString()).toBe("2024-02-08T15:00:00.000Z");
  });
});
