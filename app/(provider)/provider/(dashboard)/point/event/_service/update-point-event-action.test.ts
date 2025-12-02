import { DateTime } from "@/core/lib/date";
import { getId } from "@/core/lib/utils/id";
import { db, pointCategories, pointEvents } from "@/db";
import { PointEventPointConditionEnum } from "@/db/schema/point.enum";
import { generateTestPointEvent } from "@/tests/generators/generate-test-point-event";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import type { UpdatePointEventModelType } from "./models";
import { updatePointEventAction } from "./update-point-event-action";
describe("updatePointEventAction", { sequential: true }, () => {
  afterAll(() => {
    // モックのリセット
    vi.resetAllMocks();
  });

  it("正常にポイントイベントが更新される", async () => {
    // テストユーザーの生成
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });

    mockCheckCurrentUser(testUser);
    const categoryName = `テストカテゴリ${getId()}`;

    // テスト用のポイントカテゴリを作成
    const [testCategory] = await db
      .insert(pointCategories)
      .values({
        name: categoryName,
        description: "テスト用のカテゴリです",
        displayOrder: 0,
      })
      .returning();

    // テスト用のポイントイベントを作成
    const testEvent = await generateTestPointEvent({
      pointCategoryId: testCategory.id,
      rewardPoint: 100,
      limitPoint: 1000,
      pointCondition: PointEventPointConditionEnum.ONCE_PER_DAY,
      latitude: 35.6895,
      longitude: 139.6917,
    });

    const updateData: UpdatePointEventModelType = {
      id: testEvent.id,
      name: "更新後のテストイベント",
      rewardPoint: 200,
      pointCategoryId: testCategory.id,
      limitPoint: 2000,
      validPeriod: {
        validFrom: new Date("2024-01-01T00:00:00.000Z"),
        validTo: new Date("2024-12-31T23:59:59.999Z"),
      },
      mapPosition: {
        latitude: 35.6896,
        longitude: 139.6918,
      },
      description: "更新後のテスト用のポイントイベントです",
    };

    const result = await updatePointEventAction({
      data: updateData,
    });

    expect(result.ok).toBe(true);

    // データベースが正しく更新されたか確認
    const [updatedEvent] = await db
      .select()
      .from(pointEvents)
      .where(eq(pointEvents.id, testEvent.id))
      .limit(1);

    expect(updatedEvent).toBeDefined();
    expect(updatedEvent.name).toBe(updateData.name);
    expect(updatedEvent.rewardPoint).toBe(updateData.rewardPoint);
    expect(updatedEvent.pointCategoryId).toBe(updateData.pointCategoryId);
    expect(updatedEvent.limitPoint).toBe(updateData.limitPoint);
    expect(updatedEvent.latitude).toBe(updateData.mapPosition?.latitude);
    expect(updatedEvent.longitude).toBe(updateData.mapPosition?.longitude);
    expect(updatedEvent.description).toBe(updateData.description);
    expect(updatedEvent.validFrom).toStrictEqual(
      DateTime.fromJSDate(updateData.validPeriod?.validFrom as Date)
        .startOf("day")
        .toJSDate(),
    );
    expect(updatedEvent.validTo).toStrictEqual(
      DateTime.fromJSDate(updateData.validPeriod?.validTo as Date)
        .endOf("day")
        .toJSDate(),
    );
  });
});
