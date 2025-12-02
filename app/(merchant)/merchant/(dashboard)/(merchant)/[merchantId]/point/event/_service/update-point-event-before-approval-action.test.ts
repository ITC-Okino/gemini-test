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
import { generateTestPointEvent } from "@/tests/generators/generate-test-point-event";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import type { UpdatePointEventBeforeApprovalModelType } from "./model";
import { updatePointEventBeforeApprovalAction } from "./update-point-event-before-approval-action";

describe("updatePointEventAction", { sequential: true }, async () => {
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

  // テスト用のポイントカテゴリを作成
  const categoryName = `テストカテゴリ${getId()}`;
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
    merchantId: testMerchant.id,
    merchantStoreIds: [testMerchantStores[0].id],
    applicationStatus: "DRAFT",
  });

  it("正常にポイントイベントが更新される", async () => {
    // テストユーザーの生成
    const testUser = await generateTestUserWithMerchant({
      merchantId: testMerchant.id,
    });

    mockCheckCurrentUser(testUser);

    const updateData: UpdatePointEventBeforeApprovalModelType = {
      id: testEvent.id,
      merchantId: testMerchant.id,
      name: "更新後のテストイベント",
      rewardPoint: 200,
      pointCategoryId: testCategory.id,
      limitPoint: 2000,
      pointCondition: PointEventPointConditionEnum.ONCE_PER_DAY,
      validPeriod: {
        validFrom: new Date("2024-01-01T00:00:00.000Z"),
        validTo: new Date("2024-12-31T23:59:59.999Z"),
      },
      mapPosition: {
        latitude: 35.6896,
        longitude: 139.6918,
      },
      description: "更新後のテスト用のポイントイベントです",
      merchantStoreIds: {
        [testMerchantStores[1].id]: true,
      },
    };

    const result = await updatePointEventBeforeApprovalAction({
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

    // ポイントイベントに店舗が関連付けられているか確認
    const savedEventToMerchantStores = await db
      .select()
      .from(pointEventToMerchantStore)
      .where(eq(pointEventToMerchantStore.pointEventId, testEvent.id));
    expect(savedEventToMerchantStores.length).toBe(1);
    expect(savedEventToMerchantStores[0].merchantStoreId).toBe(
      testMerchantStores[1].id,
    );
  });

  it("自治体メンバーはポイントイベントを更新できない", async () => {
    // テストユーザーの生成
    const testUser = await generateTestUserWithProvider({
      role: "MEMBER",
    });
    mockCheckCurrentUser(testUser);

    const updateData: UpdatePointEventBeforeApprovalModelType = {
      id: testEvent.id,
      merchantId: testMerchant.id,
      name: "更新後のテストイベント",
      rewardPoint: 200,
    };

    const result = await updatePointEventBeforeApprovalAction({
      data: updateData,
    });

    // 正常終了しないこと
    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("result.ok is true");
    }
    expect(result.cause.title).toBe("想定外のエラーが発生しました");
  });
});
