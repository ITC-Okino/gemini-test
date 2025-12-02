import { getId } from "@/core/lib/utils/id";
import { db, merchantCoupons } from "@/db";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithMerchant } from "@/tests/generators/generate-test-user-with-merchant";
import { generateTestUserWithMerchantStore } from "@/tests/generators/generate-test-user-with-merchant-store";
import mockCheckCurrentUser from "@/tests/mocks/mock-check-current-user";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import type { UpdateMerchantCouponModelType } from "./models";
import { updateMerchantCouponAction } from "./update-merchant-coupon-action";

describe("updateMerchantCouponAction", async () => {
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

  it("クーポン情報を正常に更新できること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const updatedCouponData: UpdateMerchantCouponModelType = {
      id: testMerchantCoupon.id,
      name: "更新されたクーポン名",
      description: "更新されたクーポンの説明",
      type: "PAYMENT_LINKED",
      merchantStoreId: testMerchantStore.id,
      discountAmount: 2000,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    };

    const result = await updateMerchantCouponAction({
      data: updatedCouponData,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error("result.ok is false");
    }
    expect(result.data).toBeDefined();
    if (result.ok && result.data) {
      expect(result.data).toMatchObject({
        name: updatedCouponData.name,
      });
    }

    // データベースが正しく更新されているか確認
    const updatedCoupon = await db
      .select()
      .from(merchantCoupons)
      .where(eq(merchantCoupons.id, testMerchantCoupon.id))
      .get();

    expect(updatedCoupon).toMatchObject({
      name: updatedCouponData.name,
      description: updatedCouponData.description,
      discountAmount: updatedCouponData.discountAmount,
    });
  });

  it("予期せぬフォーマットが含まれる値でのクーポン更新に失敗すること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const invalidCouponData: UpdateMerchantCouponModelType = {
      id: testMerchantCoupon.id,
      name: "", // 空の名前は無効
      description: "", // 空の説明は無効
      type: "PAYMENT_LINKED",
      merchantStoreId: testMerchantStore.id,
      discountAmount: -1000, // 負の値は無効
      expiresAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 過去の日付は無効
    };

    const result = await updateMerchantCouponAction({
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

  it("更新対象のクーポンが存在しない場合、エラーが返されること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const updatedCouponData: UpdateMerchantCouponModelType = {
      id: "invalid-coupon-id",
      name: "更新されたクーポン名",
      description: "更新されたクーポンの説明",
      type: "PAYMENT_LINKED",
      merchantStoreId: testMerchantStore.id,
      discountAmount: 2000,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    };

    const result = await updateMerchantCouponAction({
      data: updatedCouponData,
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error("result.ok is true");
    }

    expect(result.cause).toBeDefined();
    if (!result.ok) {
      expect(result.cause.title).toBe("クーポンが見つかりません");
    }
  });

  // メインテストで使用しているものとは異なるテスト用の加盟店
  const testAnotherMerchant = await generateTestMerchant();
  const testAnotherMerchantStore = await generateTestMerchantStore({
    merchantId: testAnotherMerchant.id,
  });
  const testAnotherMerchantCoupon = await db
    .insert(merchantCoupons)
    .values({
      id: getId(),
      merchantId: testAnotherMerchant.id,
      name: "テストクーポン",
      description: "テストクーポンの説明",
      type: "PAYMENT_LINKED",
      merchantStoreId: testAnotherMerchantStore.id,
      discountAmount: 1000,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      status: "ACTIVE",
    })
    .returning()
    .get();
  it("対象加盟店と関連のないユーザーの場合、エラーがスローされること", async () => {
    mockCheckCurrentUser(testUserWithMerchantAdmin);

    const updatedCouponData: UpdateMerchantCouponModelType = {
      id: testAnotherMerchantCoupon.id,
      name: "更新されたクーポン名",
      description: "更新されたクーポンの説明",
      type: "PAYMENT_LINKED",
      merchantStoreId: testAnotherMerchantStore.id,
      discountAmount: 2000,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    };

    await expect(
      updateMerchantCouponAction({
        data: updatedCouponData,
      }),
    ).resolves.toMatchObject({
      ok: false,
      cause: {
        description:
          "データの送信がエラーとなりました。しばらく待ってから再度お試しください。",
        title: "想定外のエラーが発生しました",
      },
    });
  });

  it("無効な加盟店メンバーがアクセスした場合、エラーがスローされること", async () => {
    const invalidMerchant = await generateTestMerchant({
      status: "INACTIVE",
    });
    const testUserWithInvalidMerchant = await generateTestUserWithMerchant({
      merchantId: invalidMerchant.id,
    });
    mockCheckCurrentUser(testUserWithInvalidMerchant);

    const updatedCouponData: UpdateMerchantCouponModelType = {
      id: testMerchantCoupon.id,
      name: "更新されたクーポン名",
      description: "更新されたクーポンの説明",
      type: "PAYMENT_LINKED",
      merchantStoreId: testMerchantStore.id,
      discountAmount: 2000,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    };

    await expect(
      updateMerchantCouponAction({
        data: updatedCouponData,
      }),
    ).resolves.toMatchObject({
      ok: false,
      cause: {
        description:
          "データの送信がエラーとなりました。しばらく待ってから再度お試しください。",
        title: "想定外のエラーが発生しました",
      },
    });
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

    const updatedCouponData: UpdateMerchantCouponModelType = {
      id: testMerchantCoupon.id,
      name: "更新されたクーポン名",
      description: "更新されたクーポンの説明",
      type: "PAYMENT_LINKED",
      merchantStoreId: testMerchantStore.id,
      discountAmount: 2000,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    };

    await expect(
      updateMerchantCouponAction({
        data: updatedCouponData,
      }),
    ).resolves.toMatchObject({
      ok: false,
      cause: {
        description:
          "データの送信がエラーとなりました。しばらく待ってから再度お試しください。",
        title: "想定外のエラーが発生しました",
      },
    });
  });
});
