import { DateTime } from "@/core/lib/date";
import { getId } from "@/core/lib/utils/id";
import {
  db,
  pointCategories,
  pointEventToMerchantStore,
  pointEvents,
} from "@/db";
import { PointEventPointConditionEnum } from "@/db/schema/point.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStores } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { createPointEventAction } from "./create-point-event-action";
import type { CreatePointEventModelType } from "./model";

describe("createPointEventAction", { sequential: true }, async () => {
  afterAll(() => {
    // モックのリセット
    vi.resetAllMocks();
  });

  // テスト用の加盟店を作成
  const testMerchant = await generateTestMerchant();

  // テスト用の加盟店ストアを2件作成
  const testMerchantStores = await generateTestMerchantStores(2, () => ({
    merchantId: testMerchant.id,
  }));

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
    const testUser = await generateTestUserWithMerchant({
      merchantId: testMerchant.id,
    });
    mockCheckCurrentUser(testUser);

    const testData: CreatePointEventModelType = {
      name: eventName,
      rewardPoint: 100,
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
      merchantId: testMerchant.id,
      merchantStoreIds: testMerchantStores.reduce(
        (acc, store) => {
          acc[store.id] = true;
          return acc;
        },
        {} as { [key: string]: boolean },
      ),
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
    expect(savedEvent.merchantId).toBe(testData.merchantId);
    expect(savedEvent.rewardPoint).toBe(testData.rewardPoint);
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

    // ポイントイベントに店舗が関連付けられているか確認
    const savedEventToMerchantStores = await db
      .select()
      .from(pointEventToMerchantStore)
      .where(eq(pointEventToMerchantStore.pointEventId, result.data!.id));
    expect(savedEventToMerchantStores.length).toBe(testMerchantStores.length);
    for (const store of savedEventToMerchantStores) {
      expect(
        testMerchantStores.some((s) => s.id === store.merchantStoreId),
      ).toBe(true);
      expect(store.pointEventId).toBe(result.data!.id);
    }
  });

  it("自治体メンバーはポイントイベントを登録できない", async () => {
    // テストユーザーの生成
    const testUser = await generateTestUserWithProvider({
      role: "MEMBER",
    });
    mockCheckCurrentUser(testUser);

    const testData: CreatePointEventModelType = {
      name: eventName,
      rewardPoint: 100,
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
      merchantId: testMerchant.id,
      merchantStoreIds: testMerchantStores.reduce(
        (acc, store) => {
          acc[store.id] = true;
          return acc;
        },
        {} as { [key: string]: boolean },
      ),
    };

    const result = await createPointEventAction({ data: testData });

    // 正常終了しないこと
    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("result.ok is true");
    }
    expect(result.cause.title).toBe("想定外のエラーが発生しました");
  });
});
