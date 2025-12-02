import { getId } from "@/core/lib/utils/id";
import { db, pointCategories } from "@/db";
import { ProcessStatusEnum } from "@/db/enum";
import { PointEventPointConditionEnum } from "@/db/schema/point.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestPayments } from "@/tests/generators/generate-test-payment";
import { generateTestPointEvent } from "@/tests/generators/generate-test-point-event";
import { generateTestUser } from "@/tests/generators/generate-test-user";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithProvider } from "@/tests/generators/generate-test-user-with-provider";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { listPointEvents } from "./list-point-events";

describe("listPointEvents", { sequential: true }, async () => {
  afterAll(() => {
    // モックのリセット
    vi.resetAllMocks();
  });

  // テスト用の加盟店データを生成
  const testMerchant = await generateTestMerchant();

  // テスト用の加盟店ストアデータを生成
  const testMerchantStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
  });

  // テストユーザーの生成
  const testProviderUser = await generateTestUserWithMerchant({
    merchantId: testMerchant.id,
  });

  it("正常にポイントイベント一覧が取得できる", async () => {
    mockCheckCurrentUser(testProviderUser);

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

    const eventName = `テストイベント${getId()}`;

    // テスト用のポイントイベントを作成
    const testEvent = await generateTestPointEvent({
      name: eventName,
      rewardPoint: 100,
      pointCategoryId: testCategory.id,
      limitPoint: 1000,
      pointCondition: PointEventPointConditionEnum.ONCE_PER_DAY,
      merchantId: testMerchant.id,
      merchantStoreIds: [testMerchantStore.id],
      applicationStatus: "APPROVED",
    });

    // ポイントイベントの獲得
    const testUser = await generateTestUser();
    // テスト用の支払い履歴を作成
    const generatePaymentCount = 2;
    await generateTestPayments(generatePaymentCount, () => ({
      type: "POINT_EVENT",
      status: ProcessStatusEnum.SUCCESS,
      price: testEvent.rewardPoint,
      pointEventId: testEvent.id,
      userAccountId: testUser.userAccount?.id,
    }));

    const result = await listPointEvents({
      page: 0,
      pageSize: 10,
      filter: {
        search: eventName,
        status: ["ACTIVE"],
      },
      merchantId: testMerchant.id,
    });

    expect(result.pointEvents.length).toBeGreaterThan(0);
    expect(result.count).toBeGreaterThan(0);
    expect(result.pointEvents[0]).toMatchObject({
      id: expect.any(String),
      status: "ACTIVE",
      name: eventName,
      rewardPoint: 100,
      pointCategory: {
        name: categoryName,
      },
      pointCondition: PointEventPointConditionEnum.ONCE_PER_DAY,
      limitPoint: 1000,
      validFrom: expect.any(Date),
      validTo: expect.any(Date),
      assignedCount: testEvent.rewardPoint * generatePaymentCount,
      merchantStores: expect.arrayContaining([testMerchantStore.name]),
    });
  });

  it("検索条件に一致するデータがない場合は空配列が返される", async () => {
    mockCheckCurrentUser(testProviderUser);

    const result = await listPointEvents({
      merchantId: testMerchant.id,
      filter: {
        search: `テストイベント${getId()}`,
      },
    });

    expect(result.pointEvents.length).toBe(0);
    expect(result.count).toBe(0);
  });

  it("ページサイズが上限を超える場合はエラーが発生する", async () => {
    // テストユーザーの生成
    const testUser = await generateTestUserWithProvider({
      role: "ADMIN",
    });
    mockCheckCurrentUser(testUser);

    await expect(
      listPointEvents({
        //@ts-ignore
        pageSize: 1000,
      }),
    ).rejects.toThrow("ページサイズが大きすぎます");
  });
});
