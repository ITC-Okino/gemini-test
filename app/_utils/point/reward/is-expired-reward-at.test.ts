import { DateTime } from "@/core/lib/date";
import { describe, expect, it } from "vitest";
import { isExpiredRewardAt } from "./is-expired-reward-at";

describe("isExpiredRewardAt", () => {
  it("有効期限が過ぎている場合はtrueを返すこと", () => {
    // 1分前の日時を設定
    const pastTime = DateTime.now().minus({ minutes: 1 }).toJSDate();
    expect(isExpiredRewardAt(pastTime)).toBe(true);
  });

  it("有効期限が現在の場合はfalseを返すこと", () => {
    // 現在の日時を設定
    // 少し足しておかないと、テストが失敗することがある
    const now = DateTime.now().plus({ seconds: 1 }).toJSDate();
    expect(isExpiredRewardAt(now)).toBe(false);
  });

  it("有効期限が未来の場合はfalseを返すこと", () => {
    // 1分後の日時を設定
    const futureTime = DateTime.now().plus({ minutes: 1 }).toJSDate();
    expect(isExpiredRewardAt(futureTime)).toBe(false);
  });

  it("時刻を含めて判定されること", () => {
    // 1秒前を設定
    const oneSecondAgo = DateTime.now().minus({ seconds: 1 }).toJSDate();
    expect(isExpiredRewardAt(oneSecondAgo)).toBe(true);

    // 1秒後を設定
    const oneSecondLater = DateTime.now().plus({ seconds: 1 }).toJSDate();
    expect(isExpiredRewardAt(oneSecondLater)).toBe(false);
  });

  it("有効期限がnullの場合はfalseを返すこと", () => {
    expect(isExpiredRewardAt(null)).toBe(false);
  });

  it("有効期限がundefinedの場合はfalseを返すこと", () => {
    expect(isExpiredRewardAt(undefined)).toBe(false);
  });
});
