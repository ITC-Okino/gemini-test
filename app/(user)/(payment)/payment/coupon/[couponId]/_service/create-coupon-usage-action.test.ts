import mockCheckUserWithAccount from "@/app/(user)/_service/provider/mock/mock-check-user-with-account";
import { db, merchantCouponUsages } from "@/db";
import { generateTestMerchant } from "@/tests/generators/generate-test-merchant";
import { generateTestMerchantCoupon } from "@/tests/generators/generate-test-merchant-coupon";
import { generateTestMerchantCouponUsage } from "@/tests/generators/generate-test-merchant-coupon-usage";
import { generateTestMerchantStore } from "@/tests/generators/generate-test-merchant-store";
import { generateTestUserWithAccount } from "@/tests/generators/generate-test-user-with-account";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { createCouponUsageAction } from "./create-coupon-usage-action";
import type { CreateCouponUsageModelType } from "./models";

describe("createCouponUsageAction", async () => {
  // テスト用の利用者アカウントを作成
  const testUserWithAccount = await generateTestUserWithAccount();

  // テスト用の加盟店を作成
  const testMerchant = await generateTestMerchant();

  // テスト用の店舗を作成
  const testMerchantStore = await generateTestMerchantStore({
    merchantId: testMerchant.id,
  });

  // テスト用のクーポンを作成
  const testMerchantCoupon = await generateTestMerchantCoupon({
    merchantStoreId: testMerchantStore.id,
    merchantId: testMerchant.id,
    status: "ACTIVE",
  });

  // テスト用のクーポン利用履歴を作成
  const baseCreateCouponUsageInput: CreateCouponUsageModelType = {
    merchantCouponId: testMerchantCoupon.id,
    merchantStoreName: testMerchantStore.name,
    discountAmount: testMerchantCoupon.discountAmount,
  };

  afterAll(async () => {
    vi.clearAllMocks();
  });

  it("正常にクーポン利用履歴を作成できること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    const result = await createCouponUsageAction({
      data: baseCreateCouponUsageInput,
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data).toMatchObject({
        id: expect.any(String),
      });

      // クーポン利用履歴が作成されたことを確認
      const createdCouponUsage = await db
        .select()
        .from(merchantCouponUsages)
        .where(eq(merchantCouponUsages.id, result.data.id))
        .get();

      expect(createdCouponUsage).toMatchObject({
        merchantCouponId: baseCreateCouponUsageInput.merchantCouponId,
        userAccountId: testUserWithAccount.userAccount?.id,
        name: testUserWithAccount.userAccount?.name,
        merchantStoreName: baseCreateCouponUsageInput.merchantStoreName,
        discountAmount: baseCreateCouponUsageInput.discountAmount,
        acquiredAt: expect.any(Date),
        status: "UNUSED",
      });
    }
  });

  it("無効なデータでクーポン利用履歴を作成しようとするとエラーになること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    const result = await createCouponUsageAction({
      data: {
        ...baseCreateCouponUsageInput,
        merchantCouponId: "invalid-id",
      },
    });

    expect(result.ok).toBe(false);
  });

  it("未認証ユーザーがアクセスした場合、エラーがスローされること", async () => {
    mockCheckUserWithAccount({
      ...testUserWithAccount,
      userAccount: null!,
    });

    const result = await createCouponUsageAction({
      data: baseCreateCouponUsageInput,
    });

    expect(result.ok).toBe(false);
  });

  it("獲得済みのクーポンを獲得（利用履歴作成）しようとするとエラーになること", async () => {
    mockCheckUserWithAccount(testUserWithAccount);

    // 獲得済みにするクーポン
    const merchantCoupon = await generateTestMerchantCoupon({
      merchantStoreId: testMerchantStore.id,
      merchantId: testMerchant.id,
      status: "ACTIVE",
    });

    // 獲得済みのクーポン利用履歴を作成
    await generateTestMerchantCouponUsage({
      merchantCouponId: merchantCoupon.id,
      userAccountId: testUserWithAccount.userAccount.id,
      name: testUserWithAccount.userAccount.name,
      merchantStoreName: testMerchantStore.name,
      discountAmount: merchantCoupon.discountAmount,
      status: "UNUSED",
    });

    const result = await createCouponUsageAction({
      data: {
        ...baseCreateCouponUsageInput,
        merchantCouponId: merchantCoupon.id,
      },
    });

    expect(result.ok).toBe(false);
  });
});
