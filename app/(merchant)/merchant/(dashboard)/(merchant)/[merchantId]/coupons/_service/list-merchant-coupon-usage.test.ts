import { getId } from "@/core/lib/utils/id";
import type { PageSizeEnum } from "@/core/types/data-table";
import { db, merchantCouponUsages, merchantCoupons } from "@/db";
import { MerchantCouponUsageStatusEnum } from "@/db/schema/coupon.enum";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { listMerchantCouponUsage } from "./list-merchant-coupon-usage";

describe("listMerchantCouponUsage", async () => {
  // テスト用の加盟店を作成
  const testMerchant = await generateTestMerchant();

  // テスト用のクーポンを作成
  const testMerchantCoupon = await db
    .insert(merchantCoupons)
    .values({
      id: getId(),
      merchantId: testMerchant.id,
      name: "テストクーポン",
      description: "テストクーポンの説明",
      type: "PAYMENT_LINKED",
      discountAmount: 1000,
      status: "ACTIVE",
      expiresAt: new Date("2025-12-31"),
    })
    .returning()
    .then((res) => res[0]);

  // テスト用の加盟店が紐づいたユーザーを作成
  const testUserWithMerchantAdmin = await generateTestUserWithMerchant({
    merchantId: testMerchant.id,
  });
  const testUserAccount = await generateTestUserWithAccount({
    userAccount: {
      status: "ACTIVE",
    },
  });

  // テスト用のクーポン利用履歴を作成
  await db.insert(merchantCouponUsages).values({
    id: getId(),
    userAccountId: testUserAccount.userAccount.id,
    merchantCouponId: testMerchantCoupon.id,
    name: "テストクーポン",
    merchantStoreName: "テスト店舗A",
    discountAmount: 1000,
    status: MerchantCouponUsageStatusEnum.USED,
    usedAt: new Date(),
  });

  await db.insert(merchantCouponUsages).values({
    id: getId(),
    userAccountId: testUserAccount.userAccount.id,
    merchantCouponId: testMerchantCoupon.id,
    name: "テストクーポン",
    merchantStoreName: "テスト店舗B",
    discountAmount: 1000,
    status: MerchantCouponUsageStatusEnum.USED,
    usedAt: new Date(),
  });

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("クーポン利用履歴一覧を正常に取得できること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const result = await listMerchantCouponUsage({
      merchantId: testMerchant.id,
      merchantCouponId: testMerchantCoupon.id,
    });

    expect(result.usages).toBeDefined();
    expect(Array.isArray(result.usages)).toBe(true);
    expect(result.count).toBeDefined();
    expect(typeof result.count).toBe("number");

    for (const usage of result.usages) {
      expect(usage).toMatchObject({
        id: expect.any(String),
        name: expect.any(String),
        merchantStoreName: expect.any(String),
        discountAmount: expect.any(Number),
        usedAt: expect.any(Date),
      });
    }
  });

  it("店舗名での検索フィルターが正しく機能すること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const searchStoreName = "テスト店舗A";

    const result = await listMerchantCouponUsage({
      merchantId: testMerchant.id,
      merchantCouponId: testMerchantCoupon.id,
      filter: { search: searchStoreName },
    });

    expect(result.usages.length).toBeGreaterThan(0);
    expect(
      result.usages.every((usage) =>
        usage.merchantStoreName?.includes(searchStoreName),
      ),
    ).toBe(true);
  });

  it("ページネーションが正しく機能すること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const pageSize = 10 as PageSizeEnum;

    const result = await listMerchantCouponUsage({
      merchantId: testMerchant.id,
      merchantCouponId: testMerchantCoupon.id,
      pageSize,
    });

    expect(result.usages.length).toBeLessThanOrEqual(pageSize);
  });

  it("存在しないクーポンIDの場合、エラーがスローされること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    await expect(
      listMerchantCouponUsage({
        merchantId: testMerchant.id,
        merchantCouponId: "non-existent-id",
      }),
    ).rejects.toThrow();
  });

  // メインテストで使用しているものとは異なるテスト用の加盟店
  const testAnotherMerchant = await generateTestMerchant();
  it("対象加盟店と関連のないユーザーの場合、エラーがスローされること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    await expect(
      listMerchantCouponUsage({
        merchantId: testAnotherMerchant.id,
        merchantCouponId: testMerchantCoupon.id,
      }),
    ).rejects.toThrow();
  });
});
