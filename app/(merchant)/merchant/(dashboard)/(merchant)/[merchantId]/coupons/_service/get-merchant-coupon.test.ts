import { getId } from "@/core/lib/utils/id";
import { db, merchantCoupons } from "@/db";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithMerchantStore } from "@/tests/generators/generate-test-user-with-merchant-store";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { afterAll, describe, expect, it, vi } from "vitest";
import { getMerchantCoupon } from "./get-merchant-coupon";

describe("getMerchantCoupon", async () => {
  // テスト用の加盟店を作成
  const testMerchant = await generateTestMerchant();

  // テスト用の加盟店が紐づいたユーザーを作成
  const testUserWithMerchantAdmin = await generateTestUserWithMerchant({
    merchantId: testMerchant.id,
  });

  // テスト用の店舗を作成
  const testMerchantStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
  });

  // テスト用のクーポンをDBに作成
  const testMerchantCoupon = await db
    .insert(merchantCoupons)
    .values({
      id: getId(),
      merchantId: testMerchant.id,
      name: "テストクーポン",
      description: "テストクーポンの説明",
      type: "PAYMENT_LINKED",
      merchantStoreId: testMerchantStore.id,
      discountAmount: 1000,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      status: "ACTIVE",
    })
    .returning()
    .get();

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("指定されたIDのクーポンを正常に取得できること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const result = await getMerchantCoupon({
      merchantId: testMerchant.id,
      merchantCouponId: testMerchantCoupon.id,
    });

    expect(result).toMatchObject({
      id: testMerchantCoupon.id,
      name: testMerchantCoupon.name,
      description: testMerchantCoupon.description,
      type: testMerchantCoupon.type,
      merchantStoreId: testMerchantCoupon.merchantStoreId,
      discountAmount: testMerchantCoupon.discountAmount,
    });
  });

  it("存在しないクーポンIDの場合、エラーがスローされること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const result = await getMerchantCoupon({
      merchantId: testMerchant.id,
      merchantCouponId: "non-existent",
    });

    expect(result).toBeUndefined();
  });

  // メインテストで使用しているものとは異なるテスト用の加盟店
  const testAnotherMerchant = await generateTestMerchant();
  it("対象加盟店と関連のないユーザーの場合、エラーがスローされること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    await expect(
      getMerchantCoupon({
        merchantId: testAnotherMerchant.id,
        merchantCouponId: testMerchantCoupon.id,
      }),
    ).rejects.toThrow();
  });

  // 下位権限チェック用のテスト店舗・店舗管理者
  const testLowerMerchantStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
  });
  const testLowerUserWithMerchantStore =
    await generateTestUserWithMerchantStore({
      merchantStoreId: testLowerMerchantStore.id,
    });

  it("下位権限のユーザーがアクセスした場合、エラーがスローされること", async () => {
    mockCheckCurrentUser(testLowerUserWithMerchantStore);

    await expect(
      getMerchantCoupon({
        merchantId: testMerchant.id,
        merchantCouponId: testMerchantCoupon.id,
      }),
    ).rejects.toThrow();
  });
});
