import { db, payments, pointRewardUsage } from "@/db";
import { PaymentStatusEnum, PaymentTypeEnum } from "@/db/enum";
import { PointRewardCategoryEnum } from "@/db/schema/point.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestPaymentOrders } from "@/tests/generators/generate-test-payment-order";
import { generateTestPointReward } from "@/tests/generators/generate-test-point-reward";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { listPointRewardNonProductHistory } from "./list-point-reward-non-product-history";

describe("listPointRewardNonProductHistory", { sequential: true }, () => {
  afterAll(() => {
    vi.resetAllMocks();
  });

  it("正常にポイント交換商品以外の履歴一覧が取得できる", async () => {
    // テスト用の加盟店を作成
    const testMerchant = await generateTestMerchant();

    // テスト用の加盟店が紐づいたユーザーを作成
    const testUserWithMerchantAdmin = await generateTestUserWithMerchant({
      merchantId: testMerchant.id,
    });
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    // テスト用のポイント交換商品を作成
    const testReward = await generateTestPointReward({
      merchantId: testMerchant.id,
      category: PointRewardCategoryEnum.EXPERIENCE,
    });

    // テスト用の使用データを作成
    const [testUsage] = await db
      .insert(pointRewardUsage)
      .values({
        name: "テストユーザー",
        used: false,
        merchantStoreName: "テスト店舗",
      })
      .returning();

    // テスト用の支払いデータを作成
    await db.insert(payments).values({
      userAccountId: testUserWithMerchantAdmin.userAccount?.id,
      price: 100,
      type: PaymentTypeEnum.POINT_REWARD,
      pointRewardId: testReward.id,
      pointRewardUsageId: testUsage.id,
      status: PaymentStatusEnum.SUCCESS,
      tranAt: new Date(),
    });

    const result = await listPointRewardNonProductHistory({
      merchantId: testMerchant.id,
      pointRewardId: testReward.id,
      pageSize: 10,
    });

    expect(result.history.length).toBeGreaterThan(0);
    expect(result.count).toBeGreaterThan(0);
    expect(result.history[0]).toMatchObject({
      userName: "テストユーザー",
      used: false,
      merchantStoreName: testUsage.merchantStoreName,
    });
  });

  it("検索条件で履歴が絞り込める", async () => {
    // テスト用の加盟店を作成
    const testMerchant = await generateTestMerchant();

    // テスト用の加盟店が紐づいたユーザーを作成
    const testUserWithMerchantAdmin = await generateTestUserWithMerchant({
      merchantId: testMerchant.id,
    });
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    // テスト用のユーザーを作成
    const testUserWithAccount = await generateTestUserWithAccount();
    const testUserAccount = testUserWithAccount.userAccount;

    // テスト用のポイント交換商品を作成
    const testReward = await generateTestPointReward({
      category: PointRewardCategoryEnum.EXPERIENCE,
      merchantId: testMerchant.id,
    });

    // テスト用の使用データを作成
    const [testUsage1] = await db
      .insert(pointRewardUsage)
      .values({
        name: testUserAccount.name,
        used: false,
      })
      .returning();

    const paymentOrders = await generateTestPaymentOrders(2, () => ({
      userAccountId: testUserAccount.id,
    }));

    // テスト用の支払いデータを作成
    await db.insert(payments).values([
      {
        userAccountId: testUserWithMerchantAdmin.userAccount?.id,
        price: 100,
        type: PaymentTypeEnum.POINT_REWARD,
        pointRewardId: testReward.id,
        pointRewardUsageId: testUsage1.id,
        status: PaymentStatusEnum.SUCCESS,
        tranAt: new Date(),
        paymentOrderId: paymentOrders[0].id,
      },
      {
        userAccountId: testUserWithMerchantAdmin.userAccount?.id,
        price: 100,
        type: PaymentTypeEnum.POINT_REWARD,
        pointRewardId: testReward.id,
        pointRewardUsageId: testUsage1.id,
        status: PaymentStatusEnum.SUCCESS,
        tranAt: new Date(),
        paymentOrderId: paymentOrders[1].id,
      },
    ]);

    const result = await listPointRewardNonProductHistory({
      merchantId: testMerchant.id,
      pointRewardId: testReward.id,
      pageSize: 10,
      filter: {
        search: paymentOrders[0].id,
      },
    });

    expect(result.history.length).toBe(1);
    expect(result.count).toBe(1);
    expect(result.history[0].paymentOrderId).toBe(paymentOrders[0].id);
  });

  it("未使用フィルターで履歴が絞り込める", async () => {
    // テスト用の加盟店を作成
    const testMerchant = await generateTestMerchant();

    // テスト用の加盟店が紐づいたユーザーを作成
    const testUserWithMerchantAdmin = await generateTestUserWithMerchant({
      merchantId: testMerchant.id,
    });
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    // テスト用のポイント交換商品を作成
    const testReward = await generateTestPointReward({
      category: PointRewardCategoryEnum.EXPERIENCE,
      merchantId: testMerchant.id,
    });

    // テスト用の使用データを作成（未使用）
    const [testUsage1] = await db
      .insert(pointRewardUsage)
      .values({
        name: "未使用ユーザー",
        used: false,
      })
      .returning();

    // テスト用の使用データを作成（使用済み）
    const [testUsage2] = await db
      .insert(pointRewardUsage)
      .values({
        name: "使用済みユーザー",
        used: true,
        usedAt: new Date(),
      })
      .returning();

    // テスト用の支払いデータを作成
    await db.insert(payments).values([
      {
        userAccountId: testUserWithMerchantAdmin.userAccount?.id,
        price: 100,
        type: PaymentTypeEnum.POINT_REWARD,
        pointRewardId: testReward.id,
        pointRewardUsageId: testUsage1.id,
        status: PaymentStatusEnum.SUCCESS,
        tranAt: new Date(),
      },
      {
        userAccountId: testUserWithMerchantAdmin.userAccount?.id,
        price: 100,
        type: PaymentTypeEnum.POINT_REWARD,
        pointRewardId: testReward.id,
        pointRewardUsageId: testUsage2.id,
        status: PaymentStatusEnum.SUCCESS,
        tranAt: new Date(),
      },
    ]);

    const result = await listPointRewardNonProductHistory({
      merchantId: testMerchant.id,
      pointRewardId: testReward.id,
      pageSize: 10,
      filter: {
        unused: true,
      },
    });

    expect(result.history.length).toBe(1);
    expect(result.count).toBe(1);
    expect(result.history[0]).toMatchObject({
      userName: "未使用ユーザー",
      used: false,
    });
  });

  it("ページネーションが正しく動作する", async () => {
    // テスト用の加盟店を作成
    const testMerchant = await generateTestMerchant();

    // テスト用の加盟店が紐づいたユーザーを作成
    const testUserWithMerchantAdmin = await generateTestUserWithMerchant({
      merchantId: testMerchant.id,
    });
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    // テスト用のポイント交換商品を作成
    const testReward = await generateTestPointReward({
      category: PointRewardCategoryEnum.EXPERIENCE,
      merchantId: testMerchant.id,
    });

    // テスト用の使用データを作成（11件）
    const testUsages = await Promise.all(
      Array.from({ length: 11 }, async (_, i) => {
        const [usage] = await db
          .insert(pointRewardUsage)
          .values({
            name: `テストユーザー${i + 1}`,
            used: false,
          })
          .returning();
        return usage;
      }),
    );

    // テスト用の支払いデータを作成
    await db.insert(payments).values(
      testUsages.map((usage) => ({
        userAccountId: testUserWithMerchantAdmin.userAccount?.id,
        price: 100,
        type: PaymentTypeEnum.POINT_REWARD,
        pointRewardId: testReward.id,
        pointRewardUsageId: usage.id,
        status: PaymentStatusEnum.SUCCESS,
        tranAt: new Date(),
        merchantId: testMerchant.id,
      })),
    );

    // 1ページ目を取得（10件）
    const result1 = await listPointRewardNonProductHistory({
      merchantId: testMerchant.id,
      pointRewardId: testReward.id,
      pageSize: 10,
      page: 0,
    });

    expect(result1.history.length).toBe(10);
    expect(result1.count).toBe(11);

    // 2ページ目を取得（1件）
    const result2 = await listPointRewardNonProductHistory({
      merchantId: testMerchant.id,
      pointRewardId: testReward.id,
      pageSize: 10,
      page: 1,
    });

    expect(result2.history.length).toBe(1);
    expect(result2.count).toBe(11);
  });
});
