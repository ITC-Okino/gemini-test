import { db, merchantCoupons } from "@/db";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithMerchantStore } from "@/tests/generators/generate-test-user-with-merchant-store";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { createMerchantCouponAction } from "./create-merchant-coupon-action";
import type { CreateMerchantCouponModelType } from "./models";

describe("createMerchantCouponAction", async () => {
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

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("クーポンを正常に作成できること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const newCouponData: CreateMerchantCouponModelType = {
      merchantId: testMerchant.id,
      name: "テストクーポン",
      description: "テストクーポンの説明",
      type: "PAYMENT_LINKED",
      merchantStoreId: testMerchantStore.id,
      discountAmount: 1000,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 1日後
    };

    const result = await createMerchantCouponAction({
      data: newCouponData,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("result.ok is false");
    }
    expect(result.data).toBeDefined();
    if (result.ok && result.data) {
      expect(result.data.id).toBeDefined();
    }

    // データベースが正しく更新されているか確認
    const createdCoupon = await db
      .select()
      .from(merchantCoupons)
      .where(eq(merchantCoupons.id, result.data!.id))
      .get();

    expect(createdCoupon).toMatchObject({
      name: newCouponData.name,
      description: newCouponData.description,
      discountAmount: newCouponData.discountAmount,
    });
  });

  it("予期せぬフォーマットが含まれる値でのクーポン作成に失敗すること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const invalidCouponData: CreateMerchantCouponModelType = {
      merchantId: testMerchant.id,
      name: "", // 空の名前は無効
      description: "", // 空の説明は無効
      type: "PAYMENT_LINKED",
      merchantStoreId: testMerchantStore.id,
      discountAmount: -1000, // 負の値は無効
      expiresAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 過去の日付は無効
    };

    const result = await createMerchantCouponAction({
      data: invalidCouponData,
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("result.ok is true");
    }

    expect(result.cause).toBeDefined();
    if (!result.ok) {
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    }
  });

  // メインテストで使用しているものとは異なるテスト用の加盟店
  const testAnotherMerchant = await generateTestMerchant();
  it("対象加盟店と関連のないユーザーの場合、エラーがスローされること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const newCouponData: CreateMerchantCouponModelType = {
      merchantId: testAnotherMerchant.id,
      name: "テストクーポン",
      description: "テストクーポンの説明",
      type: "PAYMENT_LINKED",
      merchantStoreId: testMerchantStore.id,
      discountAmount: 1000,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    };

    const result = await createMerchantCouponAction({
      data: newCouponData,
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("result.ok is true");
    }

    expect(result.cause).toBeDefined();
    if (!result.ok) {
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    }
  });

  it("無効な加盟店でログインした場合、エラーがスローされること", async () => {
    const invalidMerchant = await generateTestMerchant({
      status: "INACTIVE",
    });

    const testUserWithMerchantAdmin = await generateTestUserWithMerchant({
      merchantId: invalidMerchant.id,
    });
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const newCouponData: CreateMerchantCouponModelType = {
      merchantId: testMerchant.id,
      name: "テストクーポン",
      description: "テストクーポンの説明",
      type: "PAYMENT_LINKED",
      merchantStoreId: testMerchantStore.id,
      discountAmount: 1000,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    };

    const result = await createMerchantCouponAction({
      data: newCouponData,
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("result.ok is true");
    }

    expect(result.cause).toBeDefined();
    if (!result.ok) {
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    }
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

    const newCouponData: CreateMerchantCouponModelType = {
      merchantId: testMerchant.id,
      name: "テストクーポン",
      description: "テストクーポンの説明",
      type: "PAYMENT_LINKED",
      merchantStoreId: testMerchantStore.id,
      discountAmount: 1000,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    };

    const result = await createMerchantCouponAction({
      data: newCouponData,
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("result.ok is true");
    }

    expect(result.cause).toBeDefined();
    if (!result.ok) {
      expect(result.cause.title).toBe("想定外のエラーが発生しました");
    }
  });
});
