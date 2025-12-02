import { generateTestPointCategory } from "@/tests/generators/generate-test-point-category";
import { generateTestPointEvent } from "@/tests/generators/generate-test-point-event";
import { describe, expect, it } from "vitest";
import { isRequiredLocationPointEventAction } from "./is-required-location-point-event-action";

describe("isRequiredLocationPointEventAction", async () => {
  const pointCategory = await generateTestPointCategory();

  // 位置情報が必要なイベント
  const pointEventWithLocation = await generateTestPointEvent({
    pointCategoryId: pointCategory.id,
    latitude: 35.681236,
    longitude: 139.767125,
    rewardPoint: 100,
    limitPoint: 1000,
  });

  // 位置情報が不要なイベント
  const pointEventWithoutLocation = await generateTestPointEvent({
    pointCategoryId: pointCategory.id,
    rewardPoint: 100,
    limitPoint: 1000,
  });

  it("位置情報が設定されているイベントの場合、isRequired が true を返すこと", async () => {
    // ポイントイベントの位置情報必須チェック
    const result = await isRequiredLocationPointEventAction({
      pointEventId: pointEventWithLocation.id,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    // 位置情報が必要と判定されることを確認
    expect(result.data.isRequired).toBe(true);
  });

  it("位置情報が設定されていないイベントの場合、isRequired が false を返すこと", async () => {
    // ポイントイベントの位置情報必須チェック
    const result = await isRequiredLocationPointEventAction({
      pointEventId: pointEventWithoutLocation.id,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    // 位置情報が不要と判定されることを確認
    expect(result.data.isRequired).toBe(false);
  });

  it("存在しないイベントIDの場合、エラーが返ること", async () => {
    // ポイントイベントの位置情報必須チェック
    const result = await isRequiredLocationPointEventAction({
      pointEventId: "not_exists_id",
    });
    expect(result.ok).toBe(false);
    if (result.ok) return;

    // エラーが返ることを確認
    expect(result.cause.title).toBe("ポイントが受け取れませんでした");
  });
});
