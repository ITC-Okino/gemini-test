import { DateTime } from "@/core/lib/date";
import { getId } from "@/core/lib/utils/id";
import { db, pointCategories, pointEvents } from "@/db";
import { PointEventPointConditionEnum } from "@/db/schema/point.enum";
import { generateTestProviderDivision } from "@/tests/generators/generate-test-provider-division";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { createPointEventAction } from "./create-point-event-action";
import type { CreatePointEventModelType } from "./models";

describe("createPointEventAction", { sequential: true }, async () => {
  afterAll(() => {
    // モックのリセット
    vi.resetAllMocks();
  });

  const providerDivision = await generateTestProviderDivision();

  const categoryName = `テストカテゴリ${getId()}`;
  const eventName = `テストイベント${getId()}`;
  const category = await db
    .insert(pointCategories)
    .values({
      name: categoryName,
      description: "テスト用のカテゴリです",
      displayOrder: 9999,
    })
    .returning();

  it("正常にポイントイベントが作成される", async () => {
    // テストユーザーの生成

    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    const testData: CreatePointEventModelType = {
      name: eventName,
      rewardPoint: 100,
      providerDivision: {
        id: providerDivision.id,
      },
      pointCategoryId: category[0].id,
      pointCondition: PointEventPointConditionEnum.ONCE_PER_DAY,
      limitPoint: 1000,
      validPeriod: {
        validFrom: new Date("2024-01-01T00:00:00.000Z"),
        validTo: new Date("2024-12-31T23:59:59.999Z"),
      },
      mapPosition: {
        latitude: 35.6895,
        longitude: 139.6917,
      },
      description: "テスト用のポイントイベントです",
    };

    const result = await createPointEventAction({ data: testData });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("想定外のエラーが発生しました");
    }
    expect(result.data).toBeDefined();
    expect(result.data?.id).toBeDefined();

    // データベースに正しく保存されたか確認
    const [savedEvent] = await db
      .select()
      .from(pointEvents)
      .where(eq(pointEvents.id, result.data!.id))
      .limit(1);

    expect(savedEvent).toBeDefined();
    expect(savedEvent.name).toBe(testData.name);
    expect(savedEvent.rewardPoint).toBe(testData.rewardPoint);
    expect(savedEvent.providerDivisionId).toBe(providerDivision.id);
    expect(savedEvent.pointCategoryId).toBe(testData.pointCategoryId);
    expect(savedEvent.limitPoint).toBe(testData.limitPoint);
    expect(savedEvent.latitude).toBe(testData.mapPosition.latitude);
    expect(savedEvent.longitude).toBe(testData.mapPosition.longitude);
    expect(savedEvent.description).toBe(testData.description);
    expect(savedEvent.validFrom).toStrictEqual(
      DateTime.fromJSDate(testData.validPeriod.validFrom)
        .startOf("day")
        .toJSDate(),
    );
    expect(savedEvent.validTo).toStrictEqual(
      DateTime.fromJSDate(testData.validPeriod.validTo).endOf("day").toJSDate(),
    );
    expect(savedEvent.pointCondition).toBe(testData.pointCondition);
  });
});
